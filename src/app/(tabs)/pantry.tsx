import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, EmptyState, Heading, Screen, Title } from '@/components/ui';
import { Colors, Radius, Spacing, TouchTarget } from '@/constants/theme';
import { getIngredient } from '@/data/ingredients';
import { INGREDIENT_CATEGORIES } from '@/models/types';
import { formatQuantity } from '@/services/units';
import { useAppStore } from '@/store/appStore';
import { expiryStatus, formatExpiry } from '@/utils/dates';

export default function PantryScreen() {
  const router = useRouter();
  const pantry = useAppStore((state) => state.pantry);
  const adjustPantryQuantity = useAppStore((state) => state.adjustPantryQuantity);
  const removePantryItem = useAppStore((state) => state.removePantryItem);
  const [query, setQuery] = useState('');
  const [expiringOnly, setExpiringOnly] = useState(false);
  const [lowOnly, setLowOnly] = useState(false);

  const filtered = useMemo(() => {
    return pantry.filter((item) => {
      const name = getIngredient(item.ingredientId).displayName.toLowerCase();
      if (query && !name.includes(query.toLowerCase())) return false;
      if (expiringOnly && expiryStatus(item.expiryDate) === 'none') return false;
      if (lowOnly && item.quantity > lowThreshold(item.unit)) return false;
      return true;
    });
  }, [pantry, query, expiringOnly, lowOnly]);

  const runningLow = pantry.filter((item) => item.quantity <= lowThreshold(item.unit)).length;
  const expiring = pantry.filter((item) => expiryStatus(item.expiryDate) !== 'none').length;

  return (
    <Screen>
      <Title>My Pantry</Title>
      <View style={styles.stats}>
        <Card style={styles.stat}><Heading>{pantry.length}</Heading><Body muted>Items</Body></Card>
        <Card style={styles.stat}><Heading>{runningLow}</Heading><Body muted>Running low</Body></Card>
        <Card style={styles.stat}><Heading>{expiring}</Heading><Body muted>Expiring soon</Body></Card>
      </View>
      <TextInput
        accessibilityLabel="Search pantry"
        placeholder="Search ingredients"
        placeholderTextColor={Colors.muted}
        value={query}
        onChangeText={setQuery}
        style={styles.search}
      />
      <View style={styles.row}>
        <Chip label="Expiring soon" selected={expiringOnly} onPress={() => setExpiringOnly((value) => !value)} />
        <Chip label="Running low" selected={lowOnly} onPress={() => setLowOnly((value) => !value)} />
      </View>
      <Button label="Add ingredient" onPress={() => router.push('/pantry-form')} />

      {filtered.length === 0 ? (
        <EmptyState
          title={pantry.length === 0 ? 'Your pantry is empty' : 'No matching ingredients'}
          message={
            pantry.length === 0
              ? 'Add the ingredients you already have so Weekwise can subtract them from your shopping list.'
              : 'Try a different search or clear the filters.'
          }
          actionLabel={pantry.length === 0 ? 'Add ingredient' : 'Clear search'}
          onAction={() => {
            if (pantry.length === 0) router.push('/pantry-form');
            else {
              setQuery('');
              setExpiringOnly(false);
              setLowOnly(false);
            }
          }}
        />
      ) : (
        INGREDIENT_CATEGORIES.map((category) => {
          const items = filtered.filter((item) => item.category === category);
          if (!items.length) return null;
          return (
            <Card key={category}>
              <Heading>{category}</Heading>
              {items.map((item) => {
                const ingredient = getIngredient(item.ingredientId);
                const status = expiryStatus(item.expiryDate);
                return (
                  <View key={item.id} style={styles.item}>
                    <Pressable onPress={() => router.push({ pathname: '/pantry-form', params: { id: item.id } })}>
                      <Text style={styles.name}>{ingredient.displayName}</Text>
                      <Body>{formatQuantity(item.quantity, item.unit)}</Body>
                      {item.expiryDate ? (
                        <Text style={[styles.expiry, status !== 'none' && styles.expiryWarn]}>
                          {status === 'expired' ? 'Expired' : status === 'soon' ? 'Use soon' : 'Expires'} {formatExpiry(item.expiryDate)}
                        </Text>
                      ) : null}
                      {item.notes ? <Body muted>{item.notes}</Body> : null}
                    </Pressable>
                    <View style={styles.row}>
                      <Button label="−" variant="secondary" onPress={() => adjustPantryQuantity(item.id, item.unit === 'g' || item.unit === 'ml' ? -50 : -1)} accessibilityLabel={`Decrease ${ingredient.displayName}`} />
                      <Button label="+" variant="secondary" onPress={() => adjustPantryQuantity(item.id, item.unit === 'g' || item.unit === 'ml' ? 50 : 1)} accessibilityLabel={`Increase ${ingredient.displayName}`} />
                      <Button label="Edit" variant="ghost" onPress={() => router.push({ pathname: '/pantry-form', params: { id: item.id } })} />
                      <Button label="Remove" variant="danger" onPress={() => removePantryItem(item.id)} />
                    </View>
                  </View>
                );
              })}
            </Card>
          );
        })
      )}
    </Screen>
  );
}

function lowThreshold(unit: string) {
  if (unit === 'g' || unit === 'ml') return 100;
  if (unit === 'kg' || unit === 'litres') return 0.2;
  return 1;
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.sm },
  stat: { flex: 1, alignItems: 'flex-start' },
  search: {
    minHeight: TouchTarget,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    color: Colors.charcoal,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  item: { gap: Spacing.sm, paddingVertical: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.line },
  name: { fontSize: 16, fontWeight: '700', color: Colors.charcoal },
  expiry: { color: Colors.muted },
  expiryWarn: { color: Colors.amber, fontWeight: '700' },
});
