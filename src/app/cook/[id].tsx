import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Body, Button, Card, Heading, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { getRecipe } from '@/data/recipes';
import { calculateScaledIngredients } from '@/services/calculations';
import { formatQuantity } from '@/services/units';

export default function CookModeScreen() {
  const { id, servings } = useLocalSearchParams<{ id: string; servings?: string }>();
  const router = useRouter();
  const recipe = getRecipe(String(id));
  const portionCount = Math.max(1, Number(servings) || recipe?.baseServings || 2);
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);

  const ingredients = useMemo(() => (recipe ? calculateScaledIngredients(recipe, portionCount) : []), [recipe, portionCount]);

  const exitCooking = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  if (!recipe) {
    return (
      <SafeAreaView style={styles.safe}>
        <Title>Recipe not found</Title>
        <Button label="Exit cooking" onPress={exitCooking} />
      </SafeAreaView>
    );
  }

  const current = recipe.instructions[step];
  const progress = `${step + 1} of ${recipe.instructions.length}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.kicker}>Cook mode</Text>
            <Title>{recipe.title}</Title>
            <Body muted>
              {portionCount} servings · Step {progress}
            </Body>
          </View>
          <Button label="Exit cooking" variant="ghost" onPress={exitCooking} />
        </View>

        <Card>
          <Heading>Ingredients</Heading>
          {ingredients.map((item) => {
            const key = `${item.ingredientId}-${item.unit}`;
            const done = Boolean(checked[key]);
            return (
              <Pressable
                key={key}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                onPress={() => setChecked((currentChecked) => ({ ...currentChecked, [key]: !done }))}
                style={styles.checkRow}>
                <View style={[styles.box, done && styles.boxOn]} />
                <Text style={[styles.ingredient, done && styles.done]}>
                  {item.displayName} · {formatQuantity(item.quantity, item.unit)}
                </Text>
              </Pressable>
            );
          })}
        </Card>

        <Card>
          <Heading>Step {step + 1}</Heading>
          <Text style={styles.instruction}>{current}</Text>
          {recipe.cookingTime > 0 && step === recipe.instructions.length - 1 ? (
            <Button
              label={secondsLeft == null ? `Start ${recipe.cookingTime} min timer` : `${Math.ceil(secondsLeft / 60)} min remaining`}
              variant="secondary"
              onPress={() => {
                if (secondsLeft != null) return;
                setSecondsLeft(recipe.cookingTime * 60);
                const timer = setInterval(() => {
                  setSecondsLeft((value) => {
                    if (value == null || value <= 1) {
                      clearInterval(timer);
                      return 0;
                    }
                    return value - 1;
                  });
                }, 1000);
              }}
            />
          ) : null}
        </Card>

        <View style={styles.nav}>
          <Button label="Previous step" variant="secondary" onPress={() => setStep((value) => Math.max(0, value - 1))} />
          <Button
            label={step === recipe.instructions.length - 1 ? 'Finish' : 'Next step'}
            onPress={() => {
              if (step === recipe.instructions.length - 1) exitCooking();
              else setStep((value) => value + 1);
            }}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 40 },
  header: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-start' },
  kicker: { color: Colors.forest, fontWeight: '700' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, minHeight: 48 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: Colors.forest },
  boxOn: { backgroundColor: Colors.forest },
  ingredient: { flex: 1, fontSize: 18, color: Colors.charcoal },
  done: { textDecorationLine: 'line-through', color: Colors.muted },
  instruction: { fontSize: 24, lineHeight: 34, color: Colors.charcoal, fontWeight: '600' },
  nav: { gap: Spacing.sm },
});
