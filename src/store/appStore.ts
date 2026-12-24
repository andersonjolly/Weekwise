import { create } from 'zustand';

import { STARTER_PANTRY } from '@/data/seedPantry';
import { RECIPES, getRecipe } from '@/data/recipes';
import { getIngredient } from '@/data/ingredients';
import {
  loadPersistedState,
  resetDatabase,
  savePersistedState,
  type PersistedAppState,
} from '@/db/database';
import {
  DEFAULT_SETTINGS,
  type MealPlan,
  type MealPlanEntry,
  type PantryItem,
  type ShoppingList,
  type ShoppingListItem,
  type StoreId,
  type Unit,
  type UserSettings,
} from '@/models/types';
import {
  aggregateWeeklyIngredients,
  generateShoppingList,
  weeklyShoppingSummary,
} from '@/services/calculations';
import { convertQuantity } from '@/services/units';
import { addWeeks, createId, startOfWeek, toIsoDate } from '@/utils/dates';

interface AppState extends PersistedAppState {
  hydrated: boolean;
  selectedWeekStart: string;
  error: string | null;
  hydrate: () => Promise<void>;
  persist: () => Promise<void>;
  completeOnboarding: (settings: Partial<UserSettings>) => Promise<void>;
  updateSettings: (settings: Partial<UserSettings>) => Promise<void>;
  toggleFavourite: (recipeId: string) => Promise<void>;
  setSelectedWeek: (weekStartDate: string) => void;
  shiftWeek: (delta: number) => void;
  getMealPlan: (weekStartDate?: string) => MealPlan;
  addMeal: (date: string, recipeId: string, servings: number, replace?: boolean) => Promise<'added' | 'needs-confirmation'>;
  removeMeal: (date: string) => Promise<void>;
  updateMealServings: (date: string, servings: number) => Promise<void>;
  moveMeal: (fromDate: string, toDate: string) => Promise<'moved' | 'needs-confirmation'>;
  upsertPantryItem: (item: Omit<PantryItem, 'id'> & { id?: string }) => Promise<void>;
  adjustPantryQuantity: (id: string, delta: number) => Promise<void>;
  removePantryItem: (id: string) => Promise<void>;
  getShoppingList: (weekStartDate?: string) => ShoppingList;
  regenerateShoppingList: (weekStartDate?: string) => Promise<void>;
  togglePurchased: (itemId: string) => Promise<void>;
  reassignStore: (itemId: string, storeId: StoreId) => Promise<void>;
  addManualShoppingItem: (input: {
    displayName: string;
    quantity: number;
    unit: Unit;
    storeId: StoreId;
  }) => Promise<void>;
  updateShoppingItem: (itemId: string, patch: Partial<ShoppingListItem>) => Promise<void>;
  removeShoppingItem: (itemId: string) => Promise<void>;
  addPurchasedItemToPantry: (itemId: string) => Promise<'added' | 'updated' | 'missing'>;
  resetAllData: () => Promise<void>;
}

function emptyPlan(weekStartDate: string): MealPlan {
  return { id: `plan-${weekStartDate}`, weekStartDate, entries: [] };
}

function emptyList(weekStartDate: string): ShoppingList {
  return { id: `shop-${weekStartDate}`, weekStartDate, items: [] };
}

function snapshot(state: AppState): PersistedAppState {
  return {
    settings: state.settings,
    favouriteIds: state.favouriteIds,
    pantry: state.pantry,
    mealPlans: state.mealPlans,
    shoppingLists: state.shoppingLists,
  };
}

function upsertPlan(plans: MealPlan[], next: MealPlan): MealPlan[] {
  const others = plans.filter((plan) => plan.weekStartDate !== next.weekStartDate);
  return [...others, next];
}

function upsertList(lists: ShoppingList[], next: ShoppingList): ShoppingList[] {
  const others = lists.filter((list) => list.weekStartDate !== next.weekStartDate);
  return [...others, next];
}

function rebuildList(
  weekStartDate: string,
  mealPlans: MealPlan[],
  pantry: PantryItem[],
  settings: UserSettings,
  shoppingLists: ShoppingList[],
): ShoppingList {
  const plan = mealPlans.find((item) => item.weekStartDate === weekStartDate) ?? emptyPlan(weekStartDate);
  const previous = shoppingLists.find((item) => item.weekStartDate === weekStartDate) ?? emptyList(weekStartDate);
  const requirements = aggregateWeeklyIngredients(plan, RECIPES);
  return {
    ...previous,
    items: generateShoppingList(requirements, pantry, settings, previous.items),
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  selectedWeekStart: toIsoDate(startOfWeek()),
  error: null,
  settings: DEFAULT_SETTINGS,
  favouriteIds: [],
  pantry: [],
  mealPlans: [],
  shoppingLists: [],

  hydrate: async () => {
    try {
      const persisted = await loadPersistedState();
      const isFresh = !persisted.settings.onboardingComplete && persisted.pantry.length === 0;
      set({
        ...persisted,
        pantry: isFresh ? STARTER_PANTRY : persisted.pantry,
        hydrated: true,
        error: null,
      });
      if (isFresh) {
        await get().persist();
      }
    } catch (error) {
      set({
        hydrated: true,
        error: error instanceof Error ? error.message : 'Could not load saved data.',
      });
    }
  },

  persist: async () => {
    await savePersistedState(snapshot(get()));
  },

  completeOnboarding: async (settings) => {
    set({
      settings: {
        ...get().settings,
        ...settings,
        onboardingComplete: true,
      },
    });
    await get().persist();
  },

  updateSettings: async (settings) => {
    set({ settings: { ...get().settings, ...settings } });
    await get().regenerateShoppingList();
    await get().persist();
  },

  toggleFavourite: async (recipeId) => {
    const favouriteIds = get().favouriteIds.includes(recipeId)
      ? get().favouriteIds.filter((id) => id !== recipeId)
      : [...get().favouriteIds, recipeId];
    set({ favouriteIds });
    await get().persist();
  },

  setSelectedWeek: (weekStartDate) => set({ selectedWeekStart: weekStartDate }),

  shiftWeek: (delta) => set({ selectedWeekStart: addWeeks(get().selectedWeekStart, delta) }),

  getMealPlan: (weekStartDate) => {
    const week = weekStartDate ?? get().selectedWeekStart;
    return get().mealPlans.find((plan) => plan.weekStartDate === week) ?? emptyPlan(week);
  },

  addMeal: async (date, recipeId, servings, replace = false) => {
    const weekStartDate = get().selectedWeekStart;
    const plan = get().getMealPlan(weekStartDate);
    const existing = plan.entries.find((entry) => entry.date === date && entry.mealType === 'dinner');
    if (existing && !replace) return 'needs-confirmation';

    const nextEntry: MealPlanEntry = {
      id: existing?.id ?? createId('meal'),
      date,
      mealType: 'dinner',
      recipeId,
      servings: Math.max(1, servings),
    };
    const entries = existing
      ? plan.entries.map((entry) => (entry.id === existing.id ? nextEntry : entry))
      : [...plan.entries, nextEntry];
    const mealPlans = upsertPlan(get().mealPlans, { ...plan, entries });
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(weekStartDate, mealPlans, get().pantry, get().settings, get().shoppingLists),
    );
    set({ mealPlans, shoppingLists });
    await get().persist();
    return 'added';
  },

  removeMeal: async (date) => {
    const weekStartDate = get().selectedWeekStart;
    const plan = get().getMealPlan(weekStartDate);
    const mealPlans = upsertPlan(get().mealPlans, {
      ...plan,
      entries: plan.entries.filter((entry) => !(entry.date === date && entry.mealType === 'dinner')),
    });
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(weekStartDate, mealPlans, get().pantry, get().settings, get().shoppingLists),
    );
    set({ mealPlans, shoppingLists });
    await get().persist();
  },

  updateMealServings: async (date, servings) => {
    const weekStartDate = get().selectedWeekStart;
    const plan = get().getMealPlan(weekStartDate);
    const mealPlans = upsertPlan(get().mealPlans, {
      ...plan,
      entries: plan.entries.map((entry) =>
        entry.date === date && entry.mealType === 'dinner'
          ? { ...entry, servings: Math.max(1, servings) }
          : entry,
      ),
    });
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(weekStartDate, mealPlans, get().pantry, get().settings, get().shoppingLists),
    );
    set({ mealPlans, shoppingLists });
    await get().persist();
  },

  moveMeal: async (fromDate, toDate) => {
    if (fromDate === toDate) return 'moved';
    const plan = get().getMealPlan();
    const source = plan.entries.find((entry) => entry.date === fromDate && entry.mealType === 'dinner');
    if (!source) return 'moved';
    const target = plan.entries.find((entry) => entry.date === toDate && entry.mealType === 'dinner');
    if (target) return 'needs-confirmation';
    const mealPlans = upsertPlan(get().mealPlans, {
      ...plan,
      entries: plan.entries.map((entry) => (entry.id === source.id ? { ...entry, date: toDate } : entry)),
    });
    set({ mealPlans });
    await get().persist();
    return 'moved';
  },

  upsertPantryItem: async (item) => {
    const ingredient = getIngredient(item.ingredientId);
    const next: PantryItem = {
      ...item,
      id: item.id ?? createId('pantry'),
      category: item.category ?? ingredient.category,
      quantity: Math.max(0, item.quantity),
    };
    const existing = get().pantry.find((entry) => entry.id === next.id);
    const pantry = existing
      ? get().pantry.map((entry) => (entry.id === next.id ? next : entry))
      : [...get().pantry, next];
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(get().selectedWeekStart, get().mealPlans, pantry, get().settings, get().shoppingLists),
    );
    set({ pantry, shoppingLists });
    await get().persist();
  },

  adjustPantryQuantity: async (id, delta) => {
    const pantry = get().pantry.map((item) =>
      item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item,
    );
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(get().selectedWeekStart, get().mealPlans, pantry, get().settings, get().shoppingLists),
    );
    set({ pantry, shoppingLists });
    await get().persist();
  },

  removePantryItem: async (id) => {
    const pantry = get().pantry.filter((item) => item.id !== id);
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(get().selectedWeekStart, get().mealPlans, pantry, get().settings, get().shoppingLists),
    );
    set({ pantry, shoppingLists });
    await get().persist();
  },

  getShoppingList: (weekStartDate) => {
    const week = weekStartDate ?? get().selectedWeekStart;
    return get().shoppingLists.find((list) => list.weekStartDate === week) ?? emptyList(week);
  },

  regenerateShoppingList: async (weekStartDate) => {
    const week = weekStartDate ?? get().selectedWeekStart;
    const shoppingLists = upsertList(
      get().shoppingLists,
      rebuildList(week, get().mealPlans, get().pantry, get().settings, get().shoppingLists),
    );
    set({ shoppingLists });
    await get().persist();
  },

  togglePurchased: async (itemId) => {
    const list = get().getShoppingList();
    const shoppingLists = upsertList(get().shoppingLists, {
      ...list,
      items: list.items.map((item) =>
        item.id === itemId ? { ...item, isPurchased: !item.isPurchased } : item,
      ),
    });
    set({ shoppingLists });
    await get().persist();
  },

  reassignStore: async (itemId, storeId) => {
    const list = get().getShoppingList();
    const shoppingLists = upsertList(get().shoppingLists, {
      ...list,
      items: list.items.map((item) => (item.id === itemId ? { ...item, storeId } : item)),
    });
    set({ shoppingLists });
    await get().persist();
  },

  addManualShoppingItem: async ({ displayName, quantity, unit, storeId }) => {
    const list = get().getShoppingList();
    const item: ShoppingListItem = {
      id: createId('manual'),
      ingredientId: `manual-${displayName.toLowerCase().replace(/\s+/g, '-')}`,
      displayName,
      requiredQuantity: quantity,
      pantryQuantity: 0,
      quantityToBuy: quantity,
      unit,
      storeId,
      isPurchased: false,
      isManualItem: true,
    };
    const shoppingLists = upsertList(get().shoppingLists, { ...list, items: [...list.items, item] });
    set({ shoppingLists });
    await get().persist();
  },

  updateShoppingItem: async (itemId, patch) => {
    const list = get().getShoppingList();
    const shoppingLists = upsertList(get().shoppingLists, {
      ...list,
      items: list.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    });
    set({ shoppingLists });
    await get().persist();
  },

  removeShoppingItem: async (itemId) => {
    const list = get().getShoppingList();
    const shoppingLists = upsertList(get().shoppingLists, {
      ...list,
      items: list.items.filter((item) => item.id !== itemId),
    });
    set({ shoppingLists });
    await get().persist();
  },

  addPurchasedItemToPantry: async (itemId) => {
    const item = get().getShoppingList().items.find((entry) => entry.id === itemId);
    if (!item) return 'missing';
    if (item.isManualItem) {
      return 'missing';
    }

    const existing = get().pantry.find((entry) => entry.ingredientId === item.ingredientId);
    if (existing) {
      const converted = convertQuantity(item.quantityToBuy, item.unit, existing.unit);
      if (converted == null) {
        await get().upsertPantryItem({
          ingredientId: item.ingredientId,
          quantity: item.quantityToBuy,
          unit: item.unit,
          category: getIngredient(item.ingredientId).category,
          preferredStoreId: item.storeId,
        });
        return 'added';
      }
      await get().upsertPantryItem({
        ...existing,
        quantity: existing.quantity + converted,
      });
      return 'updated';
    }

    await get().upsertPantryItem({
      ingredientId: item.ingredientId,
      quantity: item.quantityToBuy,
      unit: item.unit,
      category: getIngredient(item.ingredientId).category,
      preferredStoreId: item.storeId,
    });
    return 'added';
  },

  resetAllData: async () => {
    await resetDatabase();
    set({
      settings: DEFAULT_SETTINGS,
      favouriteIds: [],
      pantry: [],
      mealPlans: [],
      shoppingLists: [],
      selectedWeekStart: toIsoDate(startOfWeek()),
    });
    await get().persist();
  },
}));

export function useWeeklySummary() {
  const mealPlans = useAppStore((state) => state.mealPlans);
  const pantry = useAppStore((state) => state.pantry);
  const week = useAppStore((state) => state.selectedWeekStart);
  const plan = mealPlans.find((item) => item.weekStartDate === week) ?? emptyPlan(week);
  return weeklyShoppingSummary(plan, RECIPES, pantry);
}

export { getRecipe };
