import { Image } from 'expo-image';
import { Heart } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, FontSize, Radius, Spacing } from '@/constants/theme';
import { getRecipeImage } from '@/data/images';
import type { PantryItem, Recipe } from '@/models/types';
import { matchRecipeToPantry } from '@/services/calculations';

export function RecipeCard({
  recipe,
  pantry,
  favourite,
  onPress,
  onToggleFavourite,
}: {
  recipe: Recipe;
  pantry: PantryItem[];
  favourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}) {
  const match = matchRecipeToPantry(recipe, pantry);
  const totalTime = recipe.preparationTime + recipe.cookingTime;

  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.title}`} onPress={onPress}>
        <Image source={getRecipeImage(recipe.image)} style={styles.image} contentFit="cover" />
      </Pressable>
      <View style={styles.body}>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${recipe.title}`} onPress={onPress} style={{ flex: 1 }}>
            <Text style={styles.title}>{recipe.title}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={favourite ? `Unfavourite ${recipe.title}` : `Favourite ${recipe.title}`}
            onPress={onToggleFavourite}
            hitSlop={8}
            style={styles.heart}>
            <Heart size={22} color={favourite ? Colors.danger : Colors.muted} fill={favourite ? Colors.danger : 'transparent'} />
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={onPress}>
          <Text style={styles.meta}>
            {totalTime} minutes · {recipe.nutrition.calories} kcal · {recipe.nutrition.protein}g protein
          </Text>
          <Text style={styles.match}>
            {match.availableCount} of {match.requiredCount} ingredients available · {match.label}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.line,
  },
  image: { width: '100%', height: 168, backgroundColor: Colors.sageSoft },
  body: { padding: Spacing.lg, gap: Spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  title: { flex: 1, fontSize: FontSize.lg, fontWeight: '700', color: Colors.charcoal },
  heart: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  meta: { color: Colors.muted, fontSize: FontSize.sm },
  match: { color: Colors.forest, fontWeight: '600', fontSize: FontSize.sm },
});
