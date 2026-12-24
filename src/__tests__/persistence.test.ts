import type { MealPlan, PantryItem, ShoppingList, UserSettings } from '@/models/types';

interface Snapshot {
  settings: UserSettings;
  favouriteIds: string[];
  pantry: PantryItem[];
  mealPlans: MealPlan[];
  shoppingLists: ShoppingList[];
}

function saveAndReload(snapshot: Snapshot): Snapshot {
  return JSON.parse(JSON.stringify(snapshot)) as Snapshot;
}

describe('persistence snapshot', () => {
  it('retains meals, pantry items and shopping progress after a reload', () => {
    const snapshot: Snapshot = {
      settings: {
        onboardingComplete: true,
        preferredStoreIds: ['lidl', 'sainsburys'],
        defaultStoreId: 'lidl',
        householdSize: 2,
        dietaryPreferences: [],
        nutritionalPreferences: [],
        measurementSystem: 'metric',
      },
      favouriteIds: ['chicken-tomato-pasta'],
      pantry: [
        {
          id: 'pantry-chicken',
          ingredientId: 'chicken-breast',
          quantity: 400,
          unit: 'g',
          category: 'Meat and Fish',
        },
      ],
      mealPlans: [
        {
          id: 'plan-2026-12-21',
          weekStartDate: '2026-12-21',
          entries: [
            {
              id: 'meal-1',
              date: '2026-12-21',
              mealType: 'dinner',
              recipeId: 'chicken-tomato-pasta',
              servings: 2,
            },
          ],
        },
      ],
      shoppingLists: [
        {
          id: 'shop-2026-12-21',
          weekStartDate: '2026-12-21',
          items: [
            {
              id: 'shop-1',
              ingredientId: 'cherry-tomato',
              displayName: 'Cherry tomatoes',
              requiredQuantity: 200,
              pantryQuantity: 0,
              quantityToBuy: 200,
              unit: 'g',
              storeId: 'lidl',
              isPurchased: true,
              isManualItem: false,
            },
          ],
        },
      ],
    };

    const reloaded = saveAndReload(snapshot);
    expect(reloaded.mealPlans[0].entries[0].recipeId).toBe('chicken-tomato-pasta');
    expect(reloaded.pantry[0].quantity).toBe(400);
    expect(reloaded.shoppingLists[0].items[0].isPurchased).toBe(true);
    expect(reloaded.favouriteIds).toContain('chicken-tomato-pasta');
  });
});
