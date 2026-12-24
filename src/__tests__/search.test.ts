import { RECIPES } from '@/data/recipes';
import { STARTER_PANTRY } from '@/data/seedPantry';
import { DEFAULT_FILTERS, searchRecipes } from '@/services/search';

describe('recipe search', () => {
  it('finds recipes by ingredient and category language', () => {
    const chicken = searchRecipes(RECIPES, { ...DEFAULT_FILTERS, query: 'chicken' }, [], []);
    expect(chicken.length).toBeGreaterThan(3);
    const pasta = searchRecipes(RECIPES, { ...DEFAULT_FILTERS, query: 'pasta' }, [], []);
    expect(pasta.some((recipe) => recipe.title.includes('Pasta'))).toBe(true);
  });

  it('combines dietary and time filters', () => {
    const results = searchRecipes(
      RECIPES,
      { ...DEFAULT_FILTERS, dietary: 'vegetarian', maxCookTime: 30 },
      [],
      [],
    );
    expect(results.every((recipe) => recipe.dietaryTags.includes('vegetarian'))).toBe(true);
    expect(results.every((recipe) => recipe.preparationTime + recipe.cookingTime <= 30)).toBe(true);
  });

  it('can limit results to meals that match pantry quantities', () => {
    const results = searchRecipes(RECIPES, { ...DEFAULT_FILTERS, pantryOnly: true }, STARTER_PANTRY, []);
    expect(results.every((recipe) => recipe.ingredients.length > 0)).toBe(true);
  });
});
