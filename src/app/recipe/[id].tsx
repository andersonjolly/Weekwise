import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, EmptyState, Heading, Screen, Stepper, Title } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { getRecipeImage } from '@/data/images';
import { getRecipe } from '@/data/recipes';
import { applyPantryToScaledIngredients, calculateScaledIngredients } from '@/services/calculations';
import { formatQuantity } from '@/services/units';
import { useAppStore } from '@/store/appStore';

export default function RecipeDetailsScreen() {
  const { id, servings: servingsParam } = useLocalSearchParams<{ id: string; servings?: string }>();
  const router = useRouter();
  const recipe = getRecipe(String(id));
  const pantry = useAppStore((state) => state.pantry);
  const favouriteIds = useAppStore((state) => state.favouriteIds);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const householdSize = useAppStore((state) => state.settings.householdSize);
  const [servings, setServings] = useState(Number(servingsParam) || householdSize);

  const ingredients = useMemo(() => {
    if (!recipe) return [];
    return applyPantryToScaledIngredients(calculateScaledIngredients(recipe, servings), pantry);
  }, [recipe, servings, pantry]);

  if (!recipe) {
    return (
      <Screen>
        <EmptyState title="Recipe not found" message="This recipe is no longer available." actionLabel="Back to Explore" onAction={() => router.push('/explore')} />
      </Screen>
    );
  }

  const favourite = favouriteIds.includes(recipe.id);

  const addToWeek = () => {
    router.push({
      pathname: '/choose-day',
      params: { recipeId: recipe.id, servings: String(servings) },
    });
  };

  return (
    <Screen>
      <Image source={getRecipeImage(recipe.image)} style={styles.hero} contentFit="cover" />
      <View style={styles.titleRow}>
        <Title style={{ flex: 1 }}>{recipe.title}</Title>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={favourite ? 'Unfavourite recipe' : 'Favourite recipe'}
          onPress={() => toggleFavourite(recipe.id)}
          style={styles.heart}>
          <Heart color={favourite ? Colors.danger : Colors.muted} fill={favourite ? Colors.danger : 'transparent'} />
        </Pressable>
      </View>
      <Body>{recipe.description}</Body>
      <Body muted>
        Prep {recipe.preparationTime} min · Cook {recipe.cookingTime} min · {recipe.difficulty}
      </Body>
      <Card>
        <Heading>Portions</Heading>
        <Stepper label="recipe portions" value={servings} onChange={setServings} />
      </Card>
      <Card>
        <Heading>Nutrition per portion</Heading>
        <Body muted>Illustrative estimates for this prototype, not laboratory-verified values.</Body>
        <Body>{recipe.nutrition.calories} kcal</Body>
        <Body>{recipe.nutrition.protein}g protein</Body>
        <Body>{recipe.nutrition.carbohydrates}g carbohydrates</Body>
        <Body>{recipe.nutrition.fat}g fat</Body>
        <Body>{recipe.nutrition.fibre}g fibre</Body>
      </Card>
      <Card>
        <Heading>Ingredients</Heading>
        {ingredients.map((item) => (
          <View key={`${item.ingredientId}-${item.unit}`} style={styles.ingredient}>
            <Text style={styles.ingredientName}>{item.displayName}</Text>
            <Body>
              {formatQuantity(item.quantity, item.unit)} required · {formatQuantity(item.pantryQuantity, item.unit)} available ·{' '}
              {formatQuantity(item.quantityStillRequired, item.unit)} to buy
            </Body>
            {item.preparationNotes ? <Body muted>{item.preparationNotes}</Body> : null}
            <Text style={item.coverage === 'available' ? styles.ok : item.coverage === 'partial' ? styles.partial : styles.missing}>
              {item.coverage === 'available'
                ? 'Available in pantry'
                : item.coverage === 'partial'
                  ? 'Partly available'
                  : item.coverage === 'incompatible'
                    ? 'Pantry unit cannot be converted automatically'
                    : 'Need to buy'}
            </Text>
          </View>
        ))}
      </Card>
      <Card>
        <Heading>Method</Heading>
        {recipe.instructions.map((step, index) => (
          <Body key={step}>
            {index + 1}. {step}
          </Body>
        ))}
      </Card>
      <Button label="Add to My Week" onPress={addToWeek} />
      <Button label="Start cooking" variant="secondary" onPress={() => router.push({ pathname: '/cook/[id]', params: { id: recipe.id, servings: String(servings) } })} />
      <Button label={favourite ? 'Unfavourite' : 'Favourite'} variant="ghost" onPress={() => toggleFavourite(recipe.id)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 220, borderRadius: Radius.md, backgroundColor: Colors.sageSoft },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  heart: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  ingredient: { gap: 4, paddingVertical: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.line },
  ingredientName: { fontWeight: '700', color: Colors.charcoal, fontSize: 16 },
  ok: { color: Colors.success, fontWeight: '700' },
  partial: { color: Colors.amber, fontWeight: '700' },
  missing: { color: Colors.muted, fontWeight: '700' },
});
