import { useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Chip, EmptyState, Heading, Screen, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { STORES, type StoreId } from '@/models/types';
import { groupShoppingItemsByStore } from '@/services/calculations';
import { formatQuantity } from '@/services/units';
import { useAppStore, useWeeklySummary } from '@/store/appStore';
import { notify } from '@/utils/confirm';
import { formatWeekRange } from '@/utils/dates';

export default function ShoppingScreen() {
  const router = useRouter();
  const selectedWeekStart = useAppStore((state) => state.selectedWeekStart);
  const shoppingLists = useAppStore((state) => state.shoppingLists);
  const regenerateShoppingList = useAppStore((state) => state.regenerateShoppingList);
  const togglePurchased = useAppStore((state) => state.togglePurchased);
  const addPurchasedItemToPantry = useAppStore((state) => state.addPurchasedItemToPantry);
  const preferredStoreIds = useAppStore((state) => state.settings.preferredStoreIds);
  const summary = useWeeklySummary();
  const list = shoppingLists.find((item) => item.weekStartDate === selectedWeekStart) ?? {
    id: `shop-${selectedWeekStart}`,
    weekStartDate: selectedWeekStart,
    items: [],
  };

  useEffect(() => {
    regenerateShoppingList();
  }, [regenerateShoppingList, selectedWeekStart]);

  const grouped = groupShoppingItemsByStore(list.items);
  const purchased = list.items.filter((item) => item.isPurchased).length;
  const remaining = list.items.filter((item) => !item.isPurchased).length;
  const storesToShow: StoreId[] = [...preferredStoreIds.filter((id) => id !== 'unassigned'), 'unassigned'];

  return (
    <Screen>
      <Title>Shopping</Title>
      <Body muted>
        {formatWeekRange(selectedWeekStart)}. Lists are grouped by the supermarket you choose. This prototype does not check live stock.
      </Body>
      <View style={styles.stats}>
        <Card style={styles.stat}><Heading>{summary.requirements.length}</Heading><Body muted>Required</Body></Card>
        <Card style={styles.stat}><Heading>{summary.ingredientsAvailable}</Heading><Body muted>In pantry</Body></Card>
        <Card style={styles.stat}><Heading>{remaining}</Heading><Body muted>To buy</Body></Card>
      </View>
      <Body>
        Progress: {purchased} of {list.items.length} items purchased
      </Body>
      <View style={styles.row}>
        <Button label="Regenerate list" variant="secondary" onPress={() => regenerateShoppingList()} />
        <Button label="Add manual item" variant="ghost" onPress={() => router.push('/shopping-item')} />
      </View>

      {list.items.length === 0 ? (
        <EmptyState
          title="Nothing to buy yet"
          message="Plan a few dinners and Weekwise will subtract your pantry, then group the rest by supermarket."
          actionLabel="Plan meals"
          onAction={() => router.push('/')}
        />
      ) : (
        storesToShow.map((storeId) => {
          const items = grouped[storeId];
          const store = STORES.find((entry) => entry.id === storeId);
          const complete = items.length > 0 && items.every((item) => item.isPurchased);
          return (
            <Card key={storeId} style={complete ? styles.complete : undefined}>
              <Heading>{store?.displayName}</Heading>
              {items.length === 0 ? <Body muted>No items assigned here.</Body> : null}
              {items.map((item) => (
                <View key={item.id} style={styles.item}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: item.isPurchased }}
                    accessibilityLabel={`${item.displayName}, ${formatQuantity(item.quantityToBuy, item.unit)}`}
                    onPress={() => togglePurchased(item.id)}
                    style={styles.itemMain}>
                    <View style={[styles.checkbox, item.isPurchased && styles.checkboxOn]}>
                      {item.isPurchased ? <Check size={16} color={Colors.white} /> : null}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.name, item.isPurchased && styles.purchased]}>{item.displayName}</Text>
                      <Text style={styles.qty}>{formatQuantity(item.quantityToBuy, item.unit)}</Text>
                      {item.isManualItem ? <Body muted>Manual item</Body> : null}
                    </View>
                  </Pressable>
                  <View style={styles.row}>
                    <Chip label="Lidl" selected={item.storeId === 'lidl'} onPress={() => useAppStore.getState().reassignStore(item.id, 'lidl')} />
                    <Chip label="Sainsbury's" selected={item.storeId === 'sainsburys'} onPress={() => useAppStore.getState().reassignStore(item.id, 'sainsburys')} />
                    <Chip label="Other" selected={item.storeId === 'unassigned'} onPress={() => useAppStore.getState().reassignStore(item.id, 'unassigned')} />
                  </View>
                  <View style={styles.row}>
                    <Button label="Edit" variant="ghost" onPress={() => router.push({ pathname: '/shopping-item', params: { id: item.id } })} />
                    <Button label="Remove" variant="danger" onPress={() => useAppStore.getState().removeShoppingItem(item.id)} />
                    {item.isPurchased && !item.isManualItem ? (
                      <Button
                        label="Add to pantry"
                        variant="secondary"
                        onPress={async () => {
                          const result = await addPurchasedItemToPantry(item.id);
                          notify(
                            result === 'updated' ? 'Pantry updated' : 'Added to pantry',
                            `${item.displayName} was added to your pantry.`,
                          );
                        }}
                      />
                    ) : null}
                  </View>
                </View>
              ))}
            </Card>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.sm },
  stat: { flex: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  item: { gap: Spacing.sm, paddingVertical: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.line },
  itemMain: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: Colors.forest },
  name: { fontSize: 16, fontWeight: '700', color: Colors.charcoal },
  qty: { fontSize: 18, fontWeight: '800', color: Colors.forest },
  purchased: { textDecorationLine: 'line-through', color: Colors.muted },
  complete: { backgroundColor: Colors.sageSoft },
});
