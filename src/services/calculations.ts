import { getIngredient } from '@/data/ingredients';
import type {
  AggregatedRequirement,
  MealPlan,
  PantryCoverage,
  PantryItem,
  Recipe,
  RecipePantryMatch,
  ScaledIngredient,
  ShoppingListItem,
  StoreId,
  Unit,
  UserSettings,
} from '@/models/types';
import { areUnitsCompatible, convertQuantity, roundQuantity } from '@/services/units';
import { createId } from '@/utils/dates';

export function calculateScaledIngredients(recipe: Recipe, servings: number): ScaledIngredient[] {
  const safeServings = Math.max(1, servings);
  const factor = safeServings / recipe.baseServings;

  return recipe.ingredients.map((item) => {
    const ingredient = getIngredient(item.ingredientId);
    return {
      ...item,
      quantity: roundQuantity(item.quantity * factor, item.unit),
      displayName: ingredient.displayName,
      category: ingredient.category,
      pantryQuantity: 0,
      pantryUnit: null,
      quantityStillRequired: roundQuantity(item.quantity * factor, item.unit),
      coverage: 'missing',
    };
  });
}

export function applyPantryToScaledIngredients(
  scaled: ScaledIngredient[],
  pantry: PantryItem[],
): ScaledIngredient[] {
  return scaled.map((item) => {
    const coverage = calculatePantryCoverage(
      [
        {
          ingredientId: item.ingredientId,
          displayName: item.displayName,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
        },
      ],
      pantry,
    )[0];

    const pantryMatch = pantry.find((entry) => entry.ingredientId === item.ingredientId);
    let coverageState: ScaledIngredient['coverage'] = 'missing';
    if (!coverage.compatible && coverage.pantryQuantity > 0) coverageState = 'incompatible';
    else if (coverage.quantityToBuy <= 0) coverageState = 'available';
    else if (coverage.pantryQuantity > 0) coverageState = 'partial';

    return {
      ...item,
      pantryQuantity: coverage.pantryQuantity,
      pantryUnit: pantryMatch?.unit ?? null,
      quantityStillRequired: coverage.quantityToBuy,
      coverage: coverageState,
    };
  });
}

export function aggregateWeeklyIngredients(mealPlan: MealPlan, recipes: Recipe[]): AggregatedRequirement[] {
  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const totals = new Map<string, AggregatedRequirement>();

  for (const entry of mealPlan.entries) {
    const recipe = recipeMap.get(entry.recipeId);
    if (!recipe) continue;
    const scaled = calculateScaledIngredients(recipe, entry.servings);
    for (const item of scaled) {
      const key = `${item.ingredientId}::${familyKey(item.unit)}`;
      const existing = totals.get(key);
      if (!existing) {
        totals.set(key, {
          ingredientId: item.ingredientId,
          displayName: item.displayName,
          quantity: item.quantity,
          unit: item.unit,
          category: item.category,
        });
        continue;
      }

      const converted = convertQuantity(item.quantity, item.unit, existing.unit);
      if (converted == null) {
        const separateKey = `${item.ingredientId}::${item.unit}`;
        const separate = totals.get(separateKey);
        if (separate) {
          separate.quantity = roundQuantity(separate.quantity + item.quantity, separate.unit);
        } else {
          totals.set(separateKey, {
            ingredientId: item.ingredientId,
            displayName: item.displayName,
            quantity: item.quantity,
            unit: item.unit,
            category: item.category,
          });
        }
        continue;
      }

      existing.quantity = roundQuantity(existing.quantity + converted, existing.unit);
    }
  }

  return Array.from(totals.values()).sort((a, b) => a.displayName.localeCompare(b.displayName));
}

export function calculatePantryCoverage(
  requirements: AggregatedRequirement[],
  pantry: PantryItem[],
): PantryCoverage[] {
  return requirements.map((requirement) => {
    const matches = pantry.filter((item) => item.ingredientId === requirement.ingredientId);
    let pantryQuantity = 0;
    let compatible = matches.length === 0;

    for (const item of matches) {
      const converted = convertQuantity(item.quantity, item.unit, requirement.unit);
      if (converted == null) {
        continue;
      }
      compatible = true;
      pantryQuantity += converted;
    }

    pantryQuantity = roundQuantity(Math.max(0, pantryQuantity), requirement.unit);
    const quantityToBuy = roundQuantity(Math.max(0, requirement.quantity - pantryQuantity), requirement.unit);

    return {
      ingredientId: requirement.ingredientId,
      requiredQuantity: requirement.quantity,
      pantryQuantity,
      quantityToBuy,
      unit: requirement.unit,
      compatible: matches.length === 0 ? true : compatible,
    };
  });
}

export function generateShoppingList(
  requirements: AggregatedRequirement[],
  pantry: PantryItem[],
  settings: UserSettings,
  previousItems: ShoppingListItem[] = [],
): ShoppingListItem[] {
  const coverage = calculatePantryCoverage(requirements, pantry);
  const previousByKey = new Map(
    previousItems
      .filter((item) => !item.isManualItem)
      .map((item) => [`${item.ingredientId}::${item.unit}`, item]),
  );

  const generated = requirements.flatMap((requirement, index) => {
    const cover = coverage[index];
    if (cover.quantityToBuy <= 0) return [];

    const previous = previousByKey.get(`${requirement.ingredientId}::${requirement.unit}`);
    const pantryPreference = pantry.find((item) => item.ingredientId === requirement.ingredientId)?.preferredStoreId;
    const storeId = previous?.storeId ?? pantryPreference ?? settings.defaultStoreId ?? 'unassigned';
    const quantityToBuy = roundShoppingQuantity(cover.quantityToBuy, requirement.unit);
    const quantityChanged = previous ? previous.quantityToBuy !== quantityToBuy : true;

    return [
      {
        id: previous?.id ?? createId('shop'),
        ingredientId: requirement.ingredientId,
        displayName: requirement.displayName,
        requiredQuantity: cover.requiredQuantity,
        pantryQuantity: cover.pantryQuantity,
        quantityToBuy,
        unit: requirement.unit,
        storeId,
        isPurchased: previous && !quantityChanged ? previous.isPurchased : false,
        isManualItem: false,
      } satisfies ShoppingListItem,
    ];
  });

  const manuals = previousItems.filter((item) => item.isManualItem);
  return [...generated, ...manuals];
}

export function groupShoppingItemsByStore(items: ShoppingListItem[]): Record<StoreId, ShoppingListItem[]> {
  return {
    lidl: items.filter((item) => item.storeId === 'lidl'),
    sainsburys: items.filter((item) => item.storeId === 'sainsburys'),
    unassigned: items.filter((item) => item.storeId === 'unassigned'),
  };
}

export function reassignShoppingItem(
  items: ShoppingListItem[],
  itemId: string,
  storeId: StoreId,
): ShoppingListItem[] {
  return items.map((item) => (item.id === itemId ? { ...item, storeId } : item));
}

export function matchRecipeToPantry(recipe: Recipe, pantry: PantryItem[], servings = recipe.baseServings): RecipePantryMatch {
  const scaled = applyPantryToScaledIngredients(calculateScaledIngredients(recipe, servings), pantry);
  const availableCount = scaled.filter((item) => item.coverage === 'available').length;
  const missingCount = scaled.filter((item) => item.quantityStillRequired > 0).length;
  let label: RecipePantryMatch['label'] = 'Requires shopping';
  if (missingCount === 0) label = 'Ready to cook';
  else if (missingCount <= 2) label = 'Missing 1–2 ingredients';

  return {
    recipeId: recipe.id,
    availableCount,
    requiredCount: scaled.length,
    missingCount,
    label,
    canMakeWithPantry: missingCount === 0,
  };
}

export function weeklyShoppingSummary(mealPlan: MealPlan, recipes: Recipe[], pantry: PantryItem[]) {
  const requirements = aggregateWeeklyIngredients(mealPlan, recipes);
  const coverage = calculatePantryCoverage(requirements, pantry);
  const plannedMeals = mealPlan.entries.length;
  const plannedPortions = mealPlan.entries.reduce((sum, entry) => sum + entry.servings, 0);
  const itemsToBuy = coverage.filter((item) => item.quantityToBuy > 0).length;
  const ingredientsAvailable = coverage.filter((item) => item.quantityToBuy <= 0).length;

  return {
    plannedMeals,
    plannedPortions,
    itemsToBuy,
    ingredientsAvailable,
    requirements,
    coverage,
  };
}

function familyKey(unit: Unit): string {
  if (areUnitsCompatible(unit, 'g')) return 'mass';
  if (areUnitsCompatible(unit, 'ml')) return 'volume';
  return unit;
}

function roundShoppingQuantity(quantity: number, unit: Unit): number {
  if (unit === 'pieces' || unit === 'packs' || unit === 'tins') {
    return Math.ceil(quantity);
  }
  return quantity;
}
