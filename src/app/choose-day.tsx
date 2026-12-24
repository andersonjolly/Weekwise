import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { Body, Button, Card, Heading, Screen, Stepper, Title } from '@/components/ui';
import { getRecipe } from '@/data/recipes';
import { useAppStore } from '@/store/appStore';
import { confirmAction } from '@/utils/confirm';
import { formatDayLabel, formatShortDate, weekDates } from '@/utils/dates';

export default function ChooseDayScreen() {
  const router = useRouter();
  const { recipeId, servings, mode, fromDate } = useLocalSearchParams<{
    recipeId?: string;
    servings?: string;
    mode?: string;
    fromDate?: string;
  }>();
  const selectedWeekStart = useAppStore((state) => state.selectedWeekStart);
  const householdSize = useAppStore((state) => state.settings.householdSize);
  const mealPlans = useAppStore((state) => state.mealPlans);
  const addMeal = useAppStore((state) => state.addMeal);
  const moveMeal = useAppStore((state) => state.moveMeal);
  const removeMeal = useAppStore((state) => state.removeMeal);
  const recipe = recipeId ? getRecipe(recipeId) : undefined;
  const [portions, setPortions] = useState(Number(servings) || householdSize);
  const plan = mealPlans.find((item) => item.weekStartDate === selectedWeekStart);
  const dates = weekDates(selectedWeekStart);

  const placeMeal = async (date: string, replace = false) => {
    if (mode === 'move' && fromDate) {
      const result = await moveMeal(fromDate, date);
      if (result === 'needs-confirmation' && !replace) {
        confirmAction('Replace meal?', `${formatDayLabel(date)} already has a dinner. Replace it?`, async () => {
          const source = plan?.entries.find((entry) => entry.date === fromDate);
          if (!source) return;
          await addMeal(date, source.recipeId, source.servings, true);
          await removeMeal(fromDate);
          router.replace('/');
        }, 'Replace');
        return;
      }
      router.replace('/');
      return;
    }

    if (!recipeId) return;
    const result = await addMeal(date, recipeId, portions, replace);
    if (result === 'needs-confirmation') {
      confirmAction('Replace existing meal?', `${formatDayLabel(date)} already has a dinner planned.`, async () => {
        await addMeal(date, recipeId, portions, true);
        router.replace('/');
      }, 'Replace');
      return;
    }
    router.replace('/');
  };

  return (
    <Screen>
      <Title>{mode === 'move' ? 'Move meal' : 'Add to My Week'}</Title>
      <Body muted>
        {recipe ? `${recipe.title}. Choose a dinner slot.` : 'Choose another day this week.'}
      </Body>
      {mode !== 'move' ? <Stepper label="portions" value={portions} onChange={setPortions} /> : null}
      {dates.filter((date) => mode !== 'move' || date !== fromDate).map((date) => {
        const existing = plan?.entries.find((entry) => entry.date === date && entry.mealType === 'dinner');
        const existingRecipe = existing ? getRecipe(existing.recipeId) : undefined;
        return (
          <Card key={date}>
            <Heading>
              {formatDayLabel(date)} · {formatShortDate(date)}
            </Heading>
            <Body muted>{existingRecipe ? `Currently: ${existingRecipe.title}` : 'No dinner planned'}</Body>
            <Button
              label={existing ? 'Replace meal' : mode === 'move' ? 'Move here' : 'Add to this day'}
              onPress={() => placeMeal(date)}
            />
          </Card>
        );
      })}
    </Screen>
  );
}
