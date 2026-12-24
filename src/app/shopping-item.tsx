import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Chip, Field, Screen, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { UNITS, type StoreId, type Unit } from '@/models/types';
import { useAppStore } from '@/store/appStore';

export default function ShoppingItemScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const list = useAppStore((state) => state.getShoppingList());
  const addManualShoppingItem = useAppStore((state) => state.addManualShoppingItem);
  const updateShoppingItem = useAppStore((state) => state.updateShoppingItem);
  const existing = list.items.find((item) => item.id === id);

  const [displayName, setDisplayName] = useState(existing?.displayName ?? '');
  const [quantity, setQuantity] = useState(existing ? String(existing.quantityToBuy) : '1');
  const [unit, setUnit] = useState<Unit>(existing?.unit ?? 'pieces');
  const [storeId, setStoreId] = useState<StoreId>(existing?.storeId ?? 'unassigned');
  const [error, setError] = useState('');

  const save = async () => {
    const parsed = Number(quantity);
    if (!displayName.trim() || !Number.isFinite(parsed) || parsed <= 0) {
      setError('Enter an item name and a quantity greater than zero.');
      return;
    }
    setError('');
    if (existing) {
      await updateShoppingItem(existing.id, {
        displayName: displayName.trim(),
        quantityToBuy: parsed,
        requiredQuantity: parsed,
        unit,
        storeId,
      });
    } else {
      await addManualShoppingItem({
        displayName: displayName.trim(),
        quantity: parsed,
        unit,
        storeId,
      });
    }
    router.back();
  };

  return (
    <Screen>
      <Title>{existing ? 'Edit shopping item' : 'Add shopping item'}</Title>
      <Body muted>Manual items stay on this week&apos;s list even if the meal plan changes.</Body>
      <Field label="Item name" value={displayName} onChangeText={setDisplayName} />
      <Field label="Quantity" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
      <View style={styles.wrap}>
        {UNITS.map((value) => (
          <Chip key={value} label={value} selected={unit === value} onPress={() => setUnit(value)} />
        ))}
      </View>
      <View style={styles.wrap}>
        <Chip label="Lidl" selected={storeId === 'lidl'} onPress={() => setStoreId('lidl')} />
        <Chip label="Sainsbury's" selected={storeId === 'sainsburys'} onPress={() => setStoreId('sainsburys')} />
        <Chip label="Other / Not assigned" selected={storeId === 'unassigned'} onPress={() => setStoreId('unassigned')} />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Save item" onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  error: { color: Colors.danger, fontWeight: '700' },
});
