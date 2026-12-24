import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { Body, Button, Chip, Field, Screen, Title } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { INGREDIENTS, getIngredient } from '@/data/ingredients';
import { INGREDIENT_CATEGORIES, UNITS, type IngredientCategory, type StoreId, type Unit } from '@/models/types';
import { useAppStore } from '@/store/appStore';

interface FormValues {
  ingredientId: string;
  quantity: string;
  unit: Unit;
  category: IngredientCategory;
  expiryDate: string;
  preferredStoreId: StoreId | '';
  notes: string;
}

export default function PantryFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const pantry = useAppStore((state) => state.pantry);
  const upsertPantryItem = useAppStore((state) => state.upsertPantryItem);
  const existing = pantry.find((item) => item.id === id);
  const { control, handleSubmit, setValue, watch } = useForm<FormValues>({
    defaultValues: {
      ingredientId: existing?.ingredientId ?? 'chicken-breast',
      quantity: existing ? String(existing.quantity) : '1',
      unit: existing?.unit ?? 'g',
      category: existing?.category ?? 'Meat and Fish',
      expiryDate: existing?.expiryDate ?? '',
      preferredStoreId: existing?.preferredStoreId ?? '',
      notes: existing?.notes ?? '',
    },
  });

  const selectedIngredient = watch('ingredientId');

  const onSubmit = handleSubmit(async (values) => {
    const quantity = Number(values.quantity);
    if (!Number.isFinite(quantity) || quantity < 0) return;
    await upsertPantryItem({
      id: existing?.id,
      ingredientId: values.ingredientId,
      quantity,
      unit: values.unit,
      category: values.category,
      expiryDate: values.expiryDate || undefined,
      preferredStoreId: values.preferredStoreId || undefined,
      notes: values.notes || undefined,
    });
    router.back();
  });

  return (
    <Screen>
      <Title>{existing ? 'Edit ingredient' : 'Add ingredient'}</Title>
      <Body muted>Choose an ingredient, quantity and optional expiry date.</Body>

      <Controller
        control={control}
        name="ingredientId"
        render={({ field: { value, onChange } }) => (
          <View style={styles.wrap}>
            {INGREDIENTS.map((ingredient) => (
              <Chip
                key={ingredient.id}
                label={ingredient.displayName}
                selected={value === ingredient.id}
                onPress={() => {
                  onChange(ingredient.id);
                  setValue('unit', ingredient.standardUnit);
                  setValue('category', ingredient.category);
                }}
              />
            ))}
          </View>
        )}
      />

      <Controller
        control={control}
        name="quantity"
        render={({ field: { value, onChange } }) => (
          <Field label="Quantity" value={value} onChangeText={onChange} keyboardType="decimal-pad" />
        )}
      />

      <Controller
        control={control}
        name="unit"
        render={({ field: { value, onChange } }) => (
          <View style={styles.wrap}>
            {(getIngredient(selectedIngredient).supportedUnits.length
              ? getIngredient(selectedIngredient).supportedUnits
              : UNITS
            ).map((unit) => (
              <Chip key={unit} label={unit} selected={value === unit} onPress={() => onChange(unit)} />
            ))}
          </View>
        )}
      />

      <Controller
        control={control}
        name="category"
        render={({ field: { value, onChange } }) => (
          <View style={styles.wrap}>
            {INGREDIENT_CATEGORIES.map((category) => (
              <Chip key={category} label={category} selected={value === category} onPress={() => onChange(category)} />
            ))}
          </View>
        )}
      />

      <Controller
        control={control}
        name="expiryDate"
        render={({ field: { value, onChange } }) => (
          <Field label="Expiry date (optional, YYYY-MM-DD)" value={value} onChangeText={onChange} placeholder="2026-12-27" />
        )}
      />

      <Controller
        control={control}
        name="preferredStoreId"
        render={({ field: { value, onChange } }) => (
          <View style={styles.wrap}>
            <Chip label="No supermarket preference" selected={!value} onPress={() => onChange('')} />
            <Chip label="Lidl" selected={value === 'lidl'} onPress={() => onChange('lidl')} />
            <Chip label="Sainsbury's" selected={value === 'sainsburys'} onPress={() => onChange('sainsburys')} />
          </View>
        )}
      />

      <Controller
        control={control}
        name="notes"
        render={({ field: { value, onChange } }) => <Field label="Note (optional)" value={value} onChangeText={onChange} />}
      />

      <Button label={existing ? 'Save changes' : 'Add to pantry'} onPress={onSubmit} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
