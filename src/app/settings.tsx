import { StyleSheet, View } from 'react-native';

import { Body, Button, Card, Chip, Heading, Screen, Stepper, Title } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { DIETARY_OPTIONS, type DietaryTag, type StoreId } from '@/models/types';
import { useAppStore } from '@/store/appStore';
import { confirmAction } from '@/utils/confirm';

export default function SettingsScreen() {
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  const resetAllData = useAppStore((state) => state.resetAllData);

  const toggleStore = (storeId: StoreId) => {
    const preferredStoreIds = settings.preferredStoreIds.includes(storeId)
      ? settings.preferredStoreIds.filter((id) => id !== storeId)
      : [...settings.preferredStoreIds, storeId];
    if (!preferredStoreIds.length) return;
    updateSettings({ preferredStoreIds });
  };

  return (
    <Screen>
      <Title>Settings</Title>
      <Card>
        <Heading>Preferred supermarkets</Heading>
        <View style={styles.wrap}>
          <Chip label="Lidl" selected={settings.preferredStoreIds.includes('lidl')} onPress={() => toggleStore('lidl')} />
          <Chip
            label="Sainsbury's"
            selected={settings.preferredStoreIds.includes('sainsburys')}
            onPress={() => toggleStore('sainsburys')}
          />
        </View>
      </Card>
      <Card>
        <Heading>Default supermarket</Heading>
        <View style={styles.wrap}>
          <Chip label="Lidl" selected={settings.defaultStoreId === 'lidl'} onPress={() => updateSettings({ defaultStoreId: 'lidl' })} />
          <Chip
            label="Sainsbury's"
            selected={settings.defaultStoreId === 'sainsburys'}
            onPress={() => updateSettings({ defaultStoreId: 'sainsburys' })}
          />
        </View>
      </Card>
      <Card>
        <Heading>Household size</Heading>
        <Stepper
          label="household size"
          value={settings.householdSize}
          onChange={(householdSize) => updateSettings({ householdSize })}
        />
      </Card>
      <Card>
        <Heading>Dietary preferences</Heading>
        <View style={styles.wrap}>
          {DIETARY_OPTIONS.map((option) => (
            <Chip
              key={option.id}
              label={option.label}
              selected={option.id === 'none' ? settings.dietaryPreferences.length === 0 : settings.dietaryPreferences.includes(option.id as DietaryTag)}
              onPress={() =>
                updateSettings({
                  dietaryPreferences: option.id === 'none' ? [] : [option.id as DietaryTag],
                })
              }
            />
          ))}
        </View>
      </Card>
      <Card>
        <Heading>Nutritional preferences</Heading>
        <View style={styles.wrap}>
          {['Higher protein', 'Lighter meals'].map((label) => (
            <Chip
              key={label}
              label={label}
              selected={settings.nutritionalPreferences.includes(label)}
              onPress={() => {
                const nutritionalPreferences = settings.nutritionalPreferences.includes(label)
                  ? settings.nutritionalPreferences.filter((item) => item !== label)
                  : [...settings.nutritionalPreferences, label];
                updateSettings({ nutritionalPreferences });
              }}
            />
          ))}
        </View>
        <Body muted>These preferences are saved for later filtering. Recipe nutrition remains illustrative.</Body>
      </Card>
      <Card>
        <Heading>Measurement units</Heading>
        <Body>Metric units are used throughout: grams, kilograms, millilitres and litres.</Body>
      </Card>
      <Button
        label="Reset all data"
        variant="danger"
        onPress={() =>
          confirmAction('Reset Weekwise?', 'This clears meals, pantry, shopping progress and settings.', () => {
            resetAllData();
          }, 'Reset')
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
});
