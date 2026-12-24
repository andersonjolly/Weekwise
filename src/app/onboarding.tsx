import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Screen, Stepper, Title } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';
import { DIETARY_OPTIONS, type DietaryTag, type StoreId } from '@/models/types';
import { useAppStore } from '@/store/appStore';

export default function OnboardingScreen() {
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const householdSizeDefault = useAppStore((state) => state.settings.householdSize);
  const [stores, setStores] = useState<StoreId[]>(['lidl', 'sainsburys']);
  const [defaultStoreId, setDefaultStoreId] = useState<StoreId>('lidl');
  const [householdSize, setHouseholdSize] = useState(householdSizeDefault);
  const [dietary, setDietary] = useState<DietaryTag | 'none'>('none');

  const toggleStore = (storeId: StoreId) => {
    setStores((current) => {
      const next = current.includes(storeId) ? current.filter((id) => id !== storeId) : [...current, storeId];
      return next.length ? next : current;
    });
  };

  return (
    <Screen>
      <Text style={styles.kicker}>Welcome to</Text>
      <Title>Weekwise</Title>
      <Body muted>
        Plan dinners, keep track of what you already have, and get a shopping list grouped for Lidl and Sainsbury&apos;s.
      </Body>

      <Card>
        <Text style={styles.label}>Preferred supermarkets</Text>
        <View style={styles.row}>
          <Chip label="Lidl" selected={stores.includes('lidl')} onPress={() => toggleStore('lidl')} />
          <Chip label="Sainsbury's" selected={stores.includes('sainsburys')} onPress={() => toggleStore('sainsburys')} />
        </View>
      </Card>

      <Card>
        <Text style={styles.label}>Default supermarket</Text>
        <View style={styles.row}>
          <Chip label="Lidl" selected={defaultStoreId === 'lidl'} onPress={() => setDefaultStoreId('lidl')} />
          <Chip
            label="Sainsbury's"
            selected={defaultStoreId === 'sainsburys'}
            onPress={() => setDefaultStoreId('sainsburys')}
          />
        </View>
      </Card>

      <Card>
        <Text style={styles.label}>Default household portions</Text>
        <Stepper label="household portions" value={householdSize} onChange={setHouseholdSize} />
      </Card>

      <Card>
        <Text style={styles.label}>Dietary preference (optional)</Text>
        <View style={styles.wrap}>
          {DIETARY_OPTIONS.map((option) => (
            <Chip
              key={option.id}
              label={option.label}
              selected={dietary === option.id}
              onPress={() => setDietary(option.id)}
            />
          ))}
        </View>
      </Card>

      <Button
        label="Start planning"
        onPress={() =>
          completeOnboarding({
            preferredStoreIds: stores,
            defaultStoreId,
            householdSize,
            dietaryPreferences: dietary === 'none' ? [] : [dietary],
          })
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  kicker: { color: Colors.forest, fontWeight: '700', letterSpacing: 0.4 },
  label: { color: Colors.charcoal, fontWeight: '700', marginBottom: Spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
