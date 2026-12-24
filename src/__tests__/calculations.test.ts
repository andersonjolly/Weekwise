import { RECIPES } from '@/data/recipes';
import type { MealPlan, PantryItem, ShoppingListItem, UserSettings } from '@/models/types';
import {
  aggregateWeeklyIngredients,
  calculatePantryCoverage,
  calculateScaledIngredients,
  generateShoppingList,
  groupShoppingItemsByStore,
  matchRecipeToPantry,
  reassignShoppingItem,
} from '@/services/calculations';
import { convertQuantity } from '@/services/units';

const settings: UserSettings = {
  onboardingComplete: true,
  preferredStoreIds: ['lidl', 'sainsburys'],
  defaultStoreId: 'lidl',
  householdSize: 2,
  dietaryPreferences: [],
  nutritionalPreferences: [],
  measurementSystem: 'metric',
};

describe('ingredient calculations', () => {
  it('consolidates chicken from two recipes and subtracts pantry stock', () => {
    const mealPlan: MealPlan = {
      id: 'plan',
      weekStartDate: '2026-12-21',
      entries: [
        { id: 'a', date: '2026-12-21', mealType: 'dinner', recipeId: 'recipe-a', servings: 2 },
        { id: 'b', date: '2026-12-22', mealType: 'dinner', recipeId: 'recipe-b', servings: 2 },
      ],
    };
    const recipes = [
      {
        ...RECIPES[0],
        id: 'recipe-a',
        baseServings: 2,
        ingredients: [{ recipeId: 'recipe-a', ingredientId: 'chicken-breast', quantity: 300, unit: 'g' as const }],
      },
      {
        ...RECIPES[0],
        id: 'recipe-b',
        baseServings: 2,
        ingredients: [{ recipeId: 'recipe-b', ingredientId: 'chicken-breast', quantity: 400, unit: 'g' as const }],
      },
    ];
    const pantry: PantryItem[] = [
      {
        id: 'p1',
        ingredientId: 'chicken-breast',
        quantity: 250,
        unit: 'g',
        category: 'Meat and Fish',
      },
    ];

    const requirements = aggregateWeeklyIngredients(mealPlan, recipes);
    const coverage = calculatePantryCoverage(requirements, pantry);
    expect(requirements[0].quantity).toBe(700);
    expect(coverage[0].quantityToBuy).toBe(450);
  });

  it('scales portions linearly', () => {
    const recipe = {
      ...RECIPES[0],
      baseServings: 2,
      ingredients: [{ recipeId: RECIPES[0].id, ingredientId: 'chicken-breast', quantity: 300, unit: 'g' as const }],
    };
    expect(calculateScaledIngredients(recipe, 4)[0].quantity).toBe(600);
    expect(calculateScaledIngredients(recipe, 1)[0].quantity).toBe(150);
  });

  it('never returns a negative shopping quantity', () => {
    const coverage = calculatePantryCoverage(
      [
        {
          ingredientId: 'chicken-breast',
          displayName: 'Chicken breast',
          quantity: 500,
          unit: 'g',
          category: 'Meat and Fish',
        },
      ],
      [
        {
          id: 'p1',
          ingredientId: 'chicken-breast',
          quantity: 600,
          unit: 'g',
          category: 'Meat and Fish',
        },
      ],
    );
    expect(coverage[0].quantityToBuy).toBe(0);
  });

  it('converts kilograms and grams when subtracting pantry stock', () => {
    expect(convertQuantity(1, 'kg', 'g')).toBe(1000);
    const coverage = calculatePantryCoverage(
      [
        {
          ingredientId: 'chicken-breast',
          displayName: 'Chicken breast',
          quantity: 1,
          unit: 'kg',
          category: 'Meat and Fish',
        },
      ],
      [
        {
          id: 'p1',
          ingredientId: 'chicken-breast',
          quantity: 250,
          unit: 'g',
          category: 'Meat and Fish',
        },
      ],
    );
    expect(coverage[0].quantityToBuy).toBe(0.75);
  });

  it('does not convert incompatible units such as tins and grams', () => {
    expect(convertQuantity(1, 'tins', 'g')).toBeNull();
    const coverage = calculatePantryCoverage(
      [
        {
          ingredientId: 'chopped-tomatoes',
          displayName: 'Chopped tomatoes',
          quantity: 2,
          unit: 'tins',
          category: 'Tinned Goods',
        },
      ],
      [
        {
          id: 'p1',
          ingredientId: 'chopped-tomatoes',
          quantity: 400,
          unit: 'g',
          category: 'Tinned Goods',
        },
      ],
    );
    expect(coverage[0].quantityToBuy).toBe(2);
  });

  it('moves a shopping item between retailers without duplicating it', () => {
    const items: ShoppingListItem[] = [
      {
        id: 'shop-1',
        ingredientId: 'chicken-breast',
        displayName: 'Chicken breast',
        requiredQuantity: 300,
        pantryQuantity: 0,
        quantityToBuy: 300,
        unit: 'g',
        storeId: 'lidl',
        isPurchased: false,
        isManualItem: false,
      },
    ];
    const moved = reassignShoppingItem(items, 'shop-1', 'sainsburys');
    const grouped = groupShoppingItemsByStore(moved);
    expect(grouped.sainsburys).toHaveLength(1);
    expect(grouped.lidl).toHaveLength(0);
    expect(moved).toHaveLength(1);
  });

  it('uses pantry quantities, not just ingredient names, when matching recipes', () => {
    const recipe = {
      ...RECIPES[0],
      ingredients: [{ recipeId: RECIPES[0].id, ingredientId: 'chicken-breast', quantity: 300, unit: 'g' as const }],
    };
    const partial = matchRecipeToPantry(recipe, [
      {
        id: 'p1',
        ingredientId: 'chicken-breast',
        quantity: 100,
        unit: 'g',
        category: 'Meat and Fish',
      },
    ]);
    expect(partial.canMakeWithPantry).toBe(false);
    expect(partial.missingCount).toBe(1);
  });

  it('rounds packs, tins and pieces up on the shopping list', () => {
    const generated = generateShoppingList(
      [
        {
          ingredientId: 'wraps',
          displayName: 'Wholemeal wraps',
          quantity: 2.5,
          unit: 'packs',
          category: 'Dry Goods',
        },
      ],
      [],
      settings,
    );
    expect(generated[0].quantityToBuy).toBe(3);
  });

  it('preserves purchased state when regenerating an unchanged list', () => {
    const previous: ShoppingListItem[] = [
      {
        id: 'shop-keep',
        ingredientId: 'chicken-breast',
        displayName: 'Chicken breast',
        requiredQuantity: 300,
        pantryQuantity: 0,
        quantityToBuy: 300,
        unit: 'g',
        storeId: 'sainsburys',
        isPurchased: true,
        isManualItem: false,
      },
    ];
    const generated = generateShoppingList(
      [
        {
          ingredientId: 'chicken-breast',
          displayName: 'Chicken breast',
          quantity: 300,
          unit: 'g',
          category: 'Meat and Fish',
        },
      ],
      [],
      settings,
      previous,
    );
    expect(generated[0].isPurchased).toBe(true);
    expect(generated[0].storeId).toBe('sainsburys');
  });
});
