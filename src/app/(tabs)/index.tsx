import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Settings } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, EmptyState, Heading, Screen, Stepper, Title } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getRecipeImage } from '@/data/images';
import { getRecipe } from '@/data/recipes';
import { useAppStore, useWeeklySummary } from '@/store/appStore';
import { formatDayLabel, formatShortDate, formatWeekRange, weekDates } from '@/utils/dates';

export default function MyWeekScreen() {
  const router = useRouter();
  const selectedWeekStart = useAppStore((state) => state.selectedWeekStart);
  const shiftWeek = useAppStore((state) => state.shiftWeek);
  const mealPlans = useAppStore((state) => state.mealPlans);
  const removeMeal = useAppStore((state) => state.removeMeal);
  const updateMealServings = useAppStore((state) => state.updateMealServings);
  const regenerateShoppingList = useAppStore((state) => state.regenerateShoppingList);
  const householdSize = useAppStore((state) => state.settings.householdSize);
  const summary = useWeeklySummary();
  const plan = mealPlans.find((item) => item.weekStartDate === selectedWeekStart) ?? {
    id: `plan-${selectedWeekStart}`,
    weekStartDate: selectedWeekStart,
    entries: [],
  };

  const dates = weekDates(selectedWeekStart);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.wordmark}>Weekwise</Text>
          <Title>My Week</Title>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open settings"
          onPress={() => router.push('/settings')}
          style={styles.iconButton}>
          <Settings color={Colors.forest} size={22} />
        </Pressable>
      </View>

      <View style={styles.weekNav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous week" onPress={() => shiftWeek(-1)} style={styles.iconButton}>
          <ChevronLeft color={Colors.forest} />
        </Pressable>
        <Text style={styles.weekLabel}>{formatWeekRange(selectedWeekStart)}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next week" onPress={() => shiftWeek(1)} style={styles.iconButton}>
          <ChevronRight color={Colors.forest} />
        </Pressable>
      </View>

      {plan.entries.length === 0 ? (
        <EmptyState
          title="Your week starts here"
          message="Pick a few meals and we'll work out what you need to buy."
          actionLabel="Explore meals"
          onAction={() => router.push('/explore')}
        />
      ) : null}

      {dates.map((date) => {
        const entry = plan.entries.find((item) => item.date === date && item.mealType === 'dinner');
        const recipe = entry ? getRecipe(entry.recipeId) : undefined;
        return (
          <Card key={date}>
            <Text style={styles.day}>
              {formatDayLabel(date)} · {formatShortDate(date)}
            </Text>
            {recipe && entry ? (
              <>
                <Pressable onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id, servings: String(entry.servings) } })} accessibilityRole="button">
                  <Image source={getRecipeImage(recipe.image)} style={styles.image} contentFit="cover" />
                  <Heading>{recipe.title}</Heading>
                  <Body muted>
                    {recipe.preparationTime + recipe.cookingTime} minutes · {entry.servings} portions
                  </Body>
                </Pressable>
                <Stepper
                  label={`${formatDayLabel(date)} portions`}
                  value={entry.servings}
                  onChange={(value) => updateMealServings(date, value)}
                />
                <View style={styles.actions}>
                  <Button label="Open recipe" variant="secondary" onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: recipe.id, servings: String(entry.servings) } })} />
                  <Button
                    label="Replace"
                    variant="ghost"
                    onPress={() => router.push({ pathname: '/add-meal', params: { date, recipeId: recipe.id } })}
                  />
                  <Button
                    label="Move"
                    variant="ghost"
                    onPress={() =>
                      router.push({
                        pathname: '/choose-day',
                        params: { mode: 'move', fromDate: date, recipeId: recipe.id, servings: String(entry.servings) },
                      })
                    }
                  />
                  <Button label="Remove" variant="danger" onPress={() => removeMeal(date)} />
                </View>
              </>
            ) : (
              <Button
                label="Add meal"
                onPress={() =>
                  router.push({ pathname: '/add-meal', params: { date, servings: String(householdSize) } })
                }
              />
            )}
          </Card>
        );
      })}

      <Card>
        <Heading>Weekly shopping summary</Heading>
        <Body>Planned meals: {summary.plannedMeals}</Body>
        <Body>Planned portions: {summary.plannedPortions}</Body>
        <Body>Shopping items remaining: {summary.itemsToBuy}</Body>
        <Body>Ingredients already available: {summary.ingredientsAvailable}</Body>
        <Button
          label="Generate / View shopping list"
          onPress={async () => {
            await regenerateShoppingList();
            router.push('/shopping');
          }}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { color: Colors.forest, fontWeight: '800', letterSpacing: 0.6 },
  weekNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weekLabel: { fontSize: 16, fontWeight: '700', color: Colors.charcoal },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.sageSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: { color: Colors.forest, fontWeight: '700' },
  image: { width: '100%', height: 140, borderRadius: Radius.sm, marginVertical: Spacing.sm },
  actions: { gap: Spacing.sm },
});
