import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { RecipeCard } from '@/components/RecipeCard';
import { Body, Screen, Stepper, Title } from '@/components/ui';
import { RECIPES } from '@/data/recipes';
import { DEFAULT_FILTERS, searchRecipes } from '@/services/search';
import { useAppStore } from '@/store/appStore';
import { confirmAction } from '@/utils/confirm';
import { formatDayLabel, formatShortDate } from '@/utils/dates';

export default function AddMealScreen() {
  const router = useRouter();
  const { date, servings } = useLocalSearchParams<{ date?: string; servings?: string }>();
  const pantry = useAppStore((state) => state.pantry);
  const favouriteIds = useAppStore((state) => state.favouriteIds);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const addMeal = useAppStore((state) => state.addMeal);
  const householdSize = useAppStore((state) => state.settings.householdSize);
  const [portions, setPortions] = useState(Number(servings) || householdSize);
  const recipes = useMemo(() => searchRecipes(RECIPES, DEFAULT_FILTERS, pantry, favouriteIds), [pantry, favouriteIds]);

  const choose = (recipeId: string) => {
    if (!date) {
      router.push(`/recipe/${recipeId}`);
      return;
    }
    confirmAction(
      'Add this meal?',
      `Add to ${formatDayLabel(date)} ${formatShortDate(date)} for ${portions} portions?`,
      async () => {
        const result = await addMeal(date, recipeId, portions);
        if (result === 'needs-confirmation') {
          confirmAction('Replace existing meal?', 'This day already has a dinner. Replace it?', async () => {
            await addMeal(date, recipeId, portions, true);
            router.replace('/');
          }, 'Replace');
          return;
        }
        router.replace('/');
      },
      'Add',
    );
  };

  return (
    <Screen>
      <Title>Add meal</Title>
      <Body muted>
        {date ? `Choose a dinner for ${formatDayLabel(date)} ${formatShortDate(date)}.` : 'Choose a recipe to view.'}
      </Body>
      <Stepper label="portions" value={portions} onChange={setPortions} />
      {recipes.map((recipe) => (
        <RecipeCard
          key={recipe.id}
          recipe={recipe}
          pantry={pantry}
          favourite={favouriteIds.includes(recipe.id)}
          onPress={() => choose(recipe.id)}
          onToggleFavourite={() => toggleFavourite(recipe.id)}
        />
      ))}
    </Screen>
  );
}
