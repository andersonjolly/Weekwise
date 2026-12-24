import type { Ingredient, IngredientCategory, Unit } from '@/models/types';

function ingredient(
  id: string,
  displayName: string,
  category: IngredientCategory,
  standardUnit: Unit,
  supportedUnits: Unit[] = [standardUnit],
): Ingredient {
  return {
    id,
    canonicalName: id,
    displayName,
    category,
    standardUnit,
    supportedUnits,
  };
}

export const INGREDIENTS: Ingredient[] = [
  ingredient('chicken-breast', 'Chicken breast', 'Meat and Fish', 'g', ['g', 'kg']),
  ingredient('chicken-thigh', 'Chicken thighs', 'Meat and Fish', 'g', ['g', 'kg']),
  ingredient('beef-mince', 'Beef mince', 'Meat and Fish', 'g', ['g', 'kg']),
  ingredient('pork-sausages', 'Pork sausages', 'Meat and Fish', 'pieces'),
  ingredient('turkey-mince', 'Turkey mince', 'Meat and Fish', 'g', ['g', 'kg']),
  ingredient('salmon-fillet', 'Salmon fillets', 'Meat and Fish', 'pieces'),
  ingredient('cod-fillet', 'Cod fillets', 'Meat and Fish', 'pieces'),
  ingredient('prawns', 'Raw prawns', 'Meat and Fish', 'g', ['g', 'kg']),
  ingredient('tuna', 'Tuna in spring water', 'Tinned Goods', 'tins'),
  ingredient('eggs', 'Eggs', 'Dairy and Eggs', 'pieces'),
  ingredient('milk', 'Semi-skimmed milk', 'Dairy and Eggs', 'ml', ['ml', 'litres']),
  ingredient('cheddar', 'Mature cheddar', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('cream-cheese', 'Light cream cheese', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('greek-yoghurt', 'Greek yoghurt', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('feta', 'Feta', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('halloumi', 'Halloumi', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('parmesan', 'Parmesan', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('butter', 'Butter', 'Dairy and Eggs', 'g', ['g', 'kg']),
  ingredient('onion', 'Onions', 'Fruit and Vegetables', 'pieces'),
  ingredient('garlic', 'Garlic', 'Fruit and Vegetables', 'pieces'),
  ingredient('tomato', 'Tomatoes', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('cherry-tomato', 'Cherry tomatoes', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('pepper', 'Peppers', 'Fruit and Vegetables', 'pieces'),
  ingredient('broccoli', 'Broccoli', 'Fruit and Vegetables', 'pieces'),
  ingredient('spinach', 'Baby spinach', 'Fruit and Vegetables', 'g', ['g', 'kg', 'packs']),
  ingredient('lettuce', 'Romaine lettuce', 'Fruit and Vegetables', 'pieces'),
  ingredient('cucumber', 'Cucumber', 'Fruit and Vegetables', 'pieces'),
  ingredient('courgette', 'Courgette', 'Fruit and Vegetables', 'pieces'),
  ingredient('carrot', 'Carrots', 'Fruit and Vegetables', 'pieces'),
  ingredient('potato', 'Potatoes', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('new-potato', 'New potatoes', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('sweet-potato', 'Sweet potatoes', 'Fruit and Vegetables', 'pieces'),
  ingredient('mushrooms', 'Chestnut mushrooms', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('avocado', 'Avocado', 'Fruit and Vegetables', 'pieces'),
  ingredient('lemon', 'Lemons', 'Fruit and Vegetables', 'pieces'),
  ingredient('lime', 'Limes', 'Fruit and Vegetables', 'pieces'),
  ingredient('coriander', 'Fresh coriander', 'Fruit and Vegetables', 'packs'),
  ingredient('basil', 'Fresh basil', 'Fruit and Vegetables', 'packs'),
  ingredient('parsley', 'Fresh parsley', 'Fruit and Vegetables', 'packs'),
  ingredient('ginger', 'Fresh ginger', 'Fruit and Vegetables', 'g', ['g', 'kg']),
  ingredient('chilli', 'Red chilli', 'Fruit and Vegetables', 'pieces'),
  ingredient('spring-onion', 'Spring onions', 'Fruit and Vegetables', 'pieces'),
  ingredient('peas', 'Garden peas', 'Frozen Foods', 'g', ['g', 'kg']),
  ingredient('pasta', 'Wholewheat pasta', 'Rice, Pasta and Grains', 'g', ['g', 'kg']),
  ingredient('spaghetti', 'Spaghetti', 'Rice, Pasta and Grains', 'g', ['g', 'kg']),
  ingredient('linguine', 'Linguine', 'Rice, Pasta and Grains', 'g', ['g', 'kg']),
  ingredient('rice', 'Long grain rice', 'Rice, Pasta and Grains', 'g', ['g', 'kg']),
  ingredient('arborio-rice', 'Arborio rice', 'Rice, Pasta and Grains', 'g', ['g', 'kg']),
  ingredient('wraps', 'Wholemeal wraps', 'Dry Goods', 'packs'),
  ingredient('pitta', 'Wholemeal pitta', 'Dry Goods', 'packs'),
  ingredient('chickpeas', 'Chickpeas', 'Tinned Goods', 'tins'),
  ingredient('red-lentils', 'Red lentils', 'Dry Goods', 'g', ['g', 'kg']),
  ingredient('black-beans', 'Black beans', 'Tinned Goods', 'tins'),
  ingredient('kidney-beans', 'Kidney beans', 'Tinned Goods', 'tins'),
  ingredient('chopped-tomatoes', 'Chopped tomatoes', 'Tinned Goods', 'tins'),
  ingredient('coconut-milk', 'Coconut milk', 'Tinned Goods', 'tins'),
  ingredient('olive-oil', 'Olive oil', 'Sauces and Condiments', 'ml', ['ml', 'litres']),
  ingredient('vegetable-oil', 'Vegetable oil', 'Sauces and Condiments', 'ml', ['ml', 'litres']),
  ingredient('soy-sauce', 'Soy sauce', 'Sauces and Condiments', 'ml', ['ml', 'litres']),
  ingredient('honey', 'Honey', 'Sauces and Condiments', 'g', ['g', 'kg']),
  ingredient('tikka-paste', 'Tikka masala paste', 'Sauces and Condiments', 'g', ['g', 'kg']),
  ingredient('green-curry-paste', 'Thai green curry paste', 'Sauces and Condiments', 'g', ['g', 'kg']),
  ingredient('stock', 'Chicken stock cubes', 'Dry Goods', 'pieces'),
  ingredient('vegetable-stock', 'Vegetable stock cubes', 'Dry Goods', 'pieces'),
  ingredient('tomato-puree', 'Tomato purée', 'Sauces and Condiments', 'g', ['g', 'kg']),
  ingredient('mayonnaise', 'Light mayonnaise', 'Sauces and Condiments', 'g', ['g', 'kg']),
  ingredient('croutons', 'Croutons', 'Dry Goods', 'g', ['g', 'kg']),
  ingredient('sesame', 'Sesame seeds', 'Dry Goods', 'g', ['g', 'kg']),
  ingredient('flour', 'Plain flour', 'Dry Goods', 'g', ['g', 'kg']),
  ingredient('breadcrumbs', 'Breadcrumbs', 'Dry Goods', 'g', ['g', 'kg']),
  ingredient('mixed-salad', 'Mixed salad leaves', 'Fruit and Vegetables', 'packs'),
  ingredient('tzatziki', 'Tzatziki', 'Dairy and Eggs', 'g', ['g', 'kg']),
];

export const INGREDIENT_MAP = Object.fromEntries(INGREDIENTS.map((item) => [item.id, item])) as Record<
  string,
  Ingredient
>;

export function getIngredient(id: string): Ingredient {
  const found = INGREDIENT_MAP[id];
  if (!found) {
    return {
      id,
      canonicalName: id,
      displayName: id,
      category: 'Other',
      standardUnit: 'pieces',
      supportedUnits: ['pieces'],
    };
  }
  return found;
}
