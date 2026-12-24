import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { RecipeCard } from '@/components/RecipeCard';
import { Body, Button, Card, Chip, EmptyState, Heading, Screen, Title } from '@/components/ui';
import { Colors, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { RECIPES } from '@/data/recipes';
import { RECIPE_CATEGORIES, type DietaryTag, type Difficulty, type ExploreFilters, type RecipeCategory } from '@/models/types';
import { DEFAULT_FILTERS, hasActiveFilters, searchRecipes } from '@/services/search';
import { useAppStore } from '@/store/appStore';

export default function ExploreScreen() {
  const router = useRouter();
  const pantry = useAppStore((state) => state.pantry);
  const favouriteIds = useAppStore((state) => state.favouriteIds);
  const toggleFavourite = useAppStore((state) => state.toggleFavourite);
  const dietaryPreferences = useAppStore((state) => state.settings.dietaryPreferences);
  const [filters, setFilters] = useState<ExploreFilters>({
    ...DEFAULT_FILTERS,
    dietary: dietaryPreferences[0] ?? null,
  });
  const [showFilters, setShowFilters] = useState(false);

  const results = useMemo(
    () => searchRecipes(RECIPES, filters, pantry, favouriteIds),
    [filters, pantry, favouriteIds],
  );

  const update = (patch: Partial<ExploreFilters>) => setFilters((current) => ({ ...current, ...patch }));

  return (
    <Screen>
      <Title>Explore</Title>
      <Body muted>Search by recipe, ingredient, protein or meal type.</Body>
      <TextInput
        accessibilityLabel="Search recipes"
        placeholder="Chicken, salmon, pasta, vegetarian…"
        placeholderTextColor={Colors.muted}
        value={filters.query}
        onChangeText={(query) => update({ query })}
        style={styles.search}
      />

      <View style={styles.wrap}>
        {RECIPE_CATEGORIES.map((category) => (
          <Chip
            key={category}
            label={category}
            selected={filters.category === category}
            onPress={() => update({ category: filters.category === category ? null : (category as RecipeCategory) })}
          />
        ))}
      </View>

      <Chip
        label="Show meals I can make with what I have"
        selected={filters.pantryOnly}
        onPress={() => update({ pantryOnly: !filters.pantryOnly })}
      />

      <View style={styles.row}>
        <Button label={showFilters ? 'Hide filters' : 'Filters'} variant="secondary" onPress={() => setShowFilters((value) => !value)} />
        {hasActiveFilters(filters) ? (
          <Button label="Reset filters" variant="ghost" onPress={() => setFilters(DEFAULT_FILTERS)} />
        ) : null}
      </View>

      {showFilters ? (
        <Card>
          <Heading>Filters</Heading>
          <Body muted>Preparation time</Body>
          <View style={styles.wrap}>
            {[15, 30, 45].map((value) => (
              <Chip key={value} label={`Up to ${value} min prep`} selected={filters.maxPrepTime === value} onPress={() => update({ maxPrepTime: filters.maxPrepTime === value ? null : value })} />
            ))}
          </View>
          <Body muted>Total cooking time</Body>
          <View style={styles.wrap}>
            {[20, 30, 45, 60].map((value) => (
              <Chip key={value} label={`Up to ${value} min`} selected={filters.maxCookTime === value} onPress={() => update({ maxCookTime: filters.maxCookTime === value ? null : value })} />
            ))}
          </View>
          <Body muted>Portions</Body>
          <View style={styles.wrap}>
            {[2, 4].map((value) => (
              <Chip key={value} label={`${value}+ portions`} selected={filters.servings === value} onPress={() => update({ servings: filters.servings === value ? null : value })} />
            ))}
          </View>
          <Body muted>Calories per portion</Body>
          <View style={styles.wrap}>
            {[500, 650].map((value) => (
              <Chip key={value} label={`Under ${value} kcal`} selected={filters.maxCalories === value} onPress={() => update({ maxCalories: filters.maxCalories === value ? null : value })} />
            ))}
          </View>
          <Body muted>Protein per portion</Body>
          <View style={styles.wrap}>
            {[20, 30].map((value) => (
              <Chip key={value} label={`${value}g+ protein`} selected={filters.minProtein === value} onPress={() => update({ minProtein: filters.minProtein === value ? null : value })} />
            ))}
          </View>
          <Body muted>Dietary preference</Body>
          <View style={styles.wrap}>
            {(['vegetarian', 'pescatarian', 'dairy-free', 'gluten-free'] as DietaryTag[]).map((value) => (
              <Chip key={value} label={value} selected={filters.dietary === value} onPress={() => update({ dietary: filters.dietary === value ? null : value })} />
            ))}
          </View>
          <Body muted>Difficulty</Body>
          <View style={styles.wrap}>
            {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((value) => (
              <Chip key={value} label={value} selected={filters.difficulty === value} onPress={() => update({ difficulty: filters.difficulty === value ? null : value })} />
            ))}
          </View>
          <Chip label="Favourite recipes" selected={filters.favouritesOnly} onPress={() => update({ favouritesOnly: !filters.favouritesOnly })} />
        </Card>
      ) : null}

      <Body muted>{results.length} recipes</Body>
      {results.length === 0 ? (
        <EmptyState title="No recipes match" message="Try a different search or reset the filters." actionLabel="Reset filters" onAction={() => setFilters(DEFAULT_FILTERS)} />
      ) : (
        results.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            pantry={pantry}
            favourite={favouriteIds.includes(recipe.id)}
            onPress={() => router.push(`/recipe/${recipe.id}`)}
            onToggleFavourite={() => toggleFavourite(recipe.id)}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: TouchTarget,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    color: Colors.charcoal,
    fontSize: 16,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
});
