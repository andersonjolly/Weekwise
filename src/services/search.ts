import { getIngredient } from '@/data/ingredients';
import type { ExploreFilters, PantryItem, Recipe } from '@/models/types';
import { matchRecipeToPantry } from '@/services/calculations';

export const DEFAULT_FILTERS: ExploreFilters = {
  query: '',
  category: null,
  maxPrepTime: null,
  maxCookTime: null,
  servings: null,
  maxCalories: null,
  minProtein: null,
  dietary: null,
  difficulty: null,
  pantryOnly: false,
  favouritesOnly: false,
};

export function searchRecipes(
  recipes: Recipe[],
  filters: ExploreFilters,
  pantry: PantryItem[],
  favouriteIds: string[],
): Recipe[] {
  const query = filters.query.trim().toLowerCase();

  return recipes.filter((recipe) => {
    if (filters.category && !recipe.categories.includes(filters.category)) return false;
    if (filters.maxPrepTime != null && recipe.preparationTime > filters.maxPrepTime) return false;
    if (filters.maxCookTime != null && recipe.preparationTime + recipe.cookingTime > filters.maxCookTime) {
      return false;
    }
    if (filters.servings != null && recipe.baseServings < filters.servings) return false;
    if (filters.maxCalories != null && recipe.nutrition.calories > filters.maxCalories) return false;
    if (filters.minProtein != null && recipe.nutrition.protein < filters.minProtein) return false;
    if (filters.dietary && !recipe.dietaryTags.includes(filters.dietary) && !(filters.dietary === 'pescatarian' && recipe.dietaryTags.includes('vegetarian'))) {
      return false;
    }
    if (filters.difficulty && recipe.difficulty !== filters.difficulty) return false;
    if (filters.favouritesOnly && !favouriteIds.includes(recipe.id)) return false;

    const match = matchRecipeToPantry(recipe, pantry);
    if (filters.pantryOnly && !match.canMakeWithPantry) return false;

    if (!query) return true;

    const haystack = [
      recipe.title,
      recipe.description,
      ...recipe.categories,
      ...recipe.dietaryTags,
      ...recipe.ingredients.map((item) => getIngredient(item.ingredientId).displayName),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function hasActiveFilters(filters: ExploreFilters): boolean {
  return Boolean(
    filters.query ||
      filters.category ||
      filters.maxPrepTime ||
      filters.maxCookTime ||
      filters.servings ||
      filters.maxCalories ||
      filters.minProtein ||
      filters.dietary ||
      filters.difficulty ||
      filters.pantryOnly ||
      filters.favouritesOnly,
  );
}
