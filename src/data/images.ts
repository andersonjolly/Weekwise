export const recipeImages: Record<string, number> = {
  'chicken-tomato-pasta': require('../../assets/images/recipes/recipe-chicken-tomato-pasta.jpg'),
  'salmon-potatoes': require('../../assets/images/recipes/recipe-salmon-potatoes.jpg'),
  'beef-chilli': require('../../assets/images/recipes/recipe-beef-chilli.jpg'),
  'chicken-tikka-bowl': require('../../assets/images/recipes/recipe-chicken-tikka-bowl.jpg'),
  'lentil-dahl': require('../../assets/images/recipes/recipe-lentil-dahl.jpg'),
  'spaghetti-bolognese': require('../../assets/images/recipes/recipe-spaghetti-bolognese.jpg'),
  'cod-roast-veg': require('../../assets/images/recipes/recipe-cod-roast-veg.jpg'),
  'chicken-fajitas': require('../../assets/images/recipes/recipe-chicken-fajitas.jpg'),
  'beef-stir-fry': require('../../assets/images/recipes/recipe-beef-stir-fry.jpg'),
  'chickpea-salad': require('../../assets/images/recipes/recipe-chickpea-salad.jpg'),
  'turkey-meatballs': require('../../assets/images/recipes/recipe-turkey-meatballs.jpg'),
  'prawn-linguine': require('../../assets/images/recipes/recipe-prawn-linguine.jpg'),
  'chicken-caesar': require('../../assets/images/recipes/recipe-chicken-caesar.jpg'),
  'thai-green-curry': require('../../assets/images/recipes/recipe-thai-green-curry.jpg'),
  'sausage-traybake': require('../../assets/images/recipes/recipe-sausage-traybake.jpg'),
  'tuna-pasta-bake': require('../../assets/images/recipes/recipe-tuna-pasta-bake.jpg'),
  'halloumi-wraps': require('../../assets/images/recipes/recipe-halloumi-wraps.jpg'),
  'cottage-pie': require('../../assets/images/recipes/recipe-cottage-pie.jpg'),
  'teriyaki-chicken': require('../../assets/images/recipes/recipe-teriyaki-chicken.jpg'),
  'mushroom-risotto': require('../../assets/images/recipes/recipe-mushroom-risotto.jpg'),
  'chicken-gyros': require('../../assets/images/recipes/recipe-chicken-gyros.jpg'),
  'sweet-potato-beans': require('../../assets/images/recipes/recipe-sweet-potato-beans.jpg'),
  'chicken-traybake': require('../../assets/images/recipes/recipe-chicken-traybake.jpg'),
  'pasta-primavera': require('../../assets/images/recipes/recipe-pasta-primavera.jpg'),
};

export function getRecipeImage(imageKey: string): number {
  return recipeImages[imageKey] ?? recipeImages['chicken-tomato-pasta'];
}
