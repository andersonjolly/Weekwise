export type Unit = 'g' | 'kg' | 'ml' | 'litres' | 'pieces' | 'packs' | 'tins';

export type IngredientCategory =
  | 'Meat and Fish'
  | 'Dairy and Eggs'
  | 'Fruit and Vegetables'
  | 'Dry Goods'
  | 'Tinned Goods'
  | 'Rice, Pasta and Grains'
  | 'Sauces and Condiments'
  | 'Frozen Foods'
  | 'Other';

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type DietaryTag =
  | 'vegetarian'
  | 'pescatarian'
  | 'dairy-free'
  | 'gluten-free'
  | 'high-protein'
  | 'quick';

export type RecipeCategory =
  | 'Chicken'
  | 'Beef'
  | 'Fish'
  | 'Pasta'
  | 'Rice'
  | 'Vegetarian'
  | 'Salads'
  | 'Quick meals'
  | 'High protein';

export type StoreId = 'lidl' | 'sainsburys' | 'unassigned';

export type MeasurementSystem = 'metric';

export type PantryMatchLabel = 'Ready to cook' | 'Missing 1–2 ingredients' | 'Requires shopping';

export interface Nutrition {
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  fibre: number;
}

export interface Ingredient {
  id: string;
  canonicalName: string;
  displayName: string;
  category: IngredientCategory;
  standardUnit: Unit;
  supportedUnits: Unit[];
}

export interface RecipeIngredient {
  recipeId: string;
  ingredientId: string;
  quantity: number;
  unit: Unit;
  preparationNotes?: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  preparationTime: number;
  cookingTime: number;
  difficulty: Difficulty;
  baseServings: number;
  ingredients: RecipeIngredient[];
  instructions: string[];
  nutrition: Nutrition;
  categories: RecipeCategory[];
  dietaryTags: DietaryTag[];
}

export interface PantryItem {
  id: string;
  ingredientId: string;
  quantity: number;
  unit: Unit;
  expiryDate?: string;
  category: IngredientCategory;
  preferredStoreId?: StoreId;
  notes?: string;
}

export interface MealPlanEntry {
  id: string;
  date: string;
  mealType: MealType;
  recipeId: string;
  servings: number;
}

export interface MealPlan {
  id: string;
  weekStartDate: string;
  entries: MealPlanEntry[];
}

export interface Store {
  id: StoreId;
  name: string;
  displayName: string;
}

export interface ShoppingListItem {
  id: string;
  ingredientId: string;
  displayName: string;
  requiredQuantity: number;
  pantryQuantity: number;
  quantityToBuy: number;
  unit: Unit;
  storeId: StoreId;
  isPurchased: boolean;
  isManualItem: boolean;
  notes?: string;
}

export interface ShoppingList {
  id: string;
  weekStartDate: string;
  items: ShoppingListItem[];
}

export interface UserSettings {
  onboardingComplete: boolean;
  preferredStoreIds: StoreId[];
  defaultStoreId: StoreId;
  householdSize: number;
  dietaryPreferences: DietaryTag[];
  nutritionalPreferences: string[];
  measurementSystem: MeasurementSystem;
}

export interface ScaledIngredient extends RecipeIngredient {
  displayName: string;
  category: IngredientCategory;
  pantryQuantity: number;
  pantryUnit: Unit | null;
  quantityStillRequired: number;
  coverage: 'available' | 'partial' | 'missing' | 'incompatible';
}

export interface AggregatedRequirement {
  ingredientId: string;
  displayName: string;
  quantity: number;
  unit: Unit;
  category: IngredientCategory;
}

export interface PantryCoverage {
  ingredientId: string;
  requiredQuantity: number;
  pantryQuantity: number;
  quantityToBuy: number;
  unit: Unit;
  compatible: boolean;
}

export interface RecipePantryMatch {
  recipeId: string;
  availableCount: number;
  requiredCount: number;
  missingCount: number;
  label: PantryMatchLabel;
  canMakeWithPantry: boolean;
}

export interface ExploreFilters {
  query: string;
  category: RecipeCategory | null;
  maxPrepTime: number | null;
  maxCookTime: number | null;
  servings: number | null;
  maxCalories: number | null;
  minProtein: number | null;
  dietary: DietaryTag | null;
  difficulty: Difficulty | null;
  pantryOnly: boolean;
  favouritesOnly: boolean;
}

export const STORES: Store[] = [
  { id: 'lidl', name: 'lidl', displayName: 'Lidl' },
  { id: 'sainsburys', name: 'sainsburys', displayName: "Sainsbury's" },
  { id: 'unassigned', name: 'unassigned', displayName: 'Other / Not assigned' },
];

export const UNITS: Unit[] = ['g', 'kg', 'ml', 'litres', 'pieces', 'packs', 'tins'];

export const INGREDIENT_CATEGORIES: IngredientCategory[] = [
  'Meat and Fish',
  'Dairy and Eggs',
  'Fruit and Vegetables',
  'Dry Goods',
  'Tinned Goods',
  'Rice, Pasta and Grains',
  'Sauces and Condiments',
  'Frozen Foods',
  'Other',
];

export const RECIPE_CATEGORIES: RecipeCategory[] = [
  'Chicken',
  'Beef',
  'Fish',
  'Pasta',
  'Rice',
  'Vegetarian',
  'Salads',
  'Quick meals',
  'High protein',
];

export const DIETARY_OPTIONS: { id: DietaryTag | 'none'; label: string }[] = [
  { id: 'none', label: 'No preference' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'pescatarian', label: 'Pescatarian' },
  { id: 'dairy-free', label: 'Dairy-free' },
  { id: 'gluten-free', label: 'Gluten-free' },
];

export const DEFAULT_SETTINGS: UserSettings = {
  onboardingComplete: false,
  preferredStoreIds: ['lidl', 'sainsburys'],
  defaultStoreId: 'lidl',
  householdSize: 2,
  dietaryPreferences: [],
  nutritionalPreferences: [],
  measurementSystem: 'metric',
};
