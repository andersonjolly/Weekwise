import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, FontSize, Radius, Spacing, TouchTarget } from '@/constants/theme';

export function Screen({
  children,
  scroll = true,
  padded = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
}) {
  const content = (
    <View style={[styles.screenInner, padded && styles.padded, styles.maxWidth]}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text style={styles.heading}>{children}</Text>;
}

export function Body({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[styles.body, muted && styles.muted]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      <Text
        style={[
          styles.buttonLabel,
          variant !== 'primary' && variant !== 'danger' && styles.buttonLabelDark,
          variant === 'danger' && styles.buttonLabelLight,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected = false,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.muted}
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Card style={styles.empty}>
      <Heading>{title}</Heading>
      <Body muted>{message}</Body>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} /> : null}
    </Card>
  );
}

export function LoadingState({ label = 'Loading Weekwise…' }: { label?: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={Colors.forest} />
      <Body muted>{label}</Body>
    </View>
  );
}

export function Stepper({
  value,
  onChange,
  min = 1,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label: string;
}) {
  return (
    <View style={styles.stepper} accessibilityLabel={label}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${label}`}
        onPress={() => onChange(Math.max(min, value - 1))}
        style={styles.stepperButton}>
        <Text style={styles.stepperSymbol}>−</Text>
      </Pressable>
      <Text style={styles.stepperValue}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Increase ${label}`}
        onPress={() => onChange(value + 1)}
        style={styles.stepperButton}>
        <Text style={styles.stepperSymbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { paddingBottom: 120, alignItems: 'center' },
  screenInner: { flexGrow: 1, gap: Spacing.lg, width: '100%' },
  maxWidth: { maxWidth: 720, alignSelf: 'center' },
  padded: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.md },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.charcoal },
  heading: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.charcoal },
  body: { fontSize: FontSize.md, lineHeight: 22, color: Colors.charcoal },
  muted: { color: Colors.muted },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  button: {
    minHeight: TouchTarget,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  buttonPrimary: { backgroundColor: Colors.forest },
  buttonSecondary: { backgroundColor: Colors.sage },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: Colors.line },
  buttonDanger: { backgroundColor: Colors.danger },
  buttonLabel: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
  buttonLabelDark: { color: Colors.forest },
  buttonLabelLight: { color: Colors.white },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  chip: {
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.sageSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Colors.forest },
  chipLabel: { color: Colors.forest, fontWeight: '600' },
  chipLabelSelected: { color: Colors.white },
  field: { gap: Spacing.xs },
  fieldLabel: { color: Colors.muted, fontWeight: '600' },
  input: {
    minHeight: TouchTarget,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    color: Colors.charcoal,
    fontSize: FontSize.md,
  },
  empty: { alignItems: 'flex-start' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.md, backgroundColor: Colors.cream },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  stepperButton: {
    width: TouchTarget,
    height: TouchTarget,
    borderRadius: Radius.pill,
    backgroundColor: Colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperSymbol: { fontSize: 24, color: Colors.forest, fontWeight: '700' },
  stepperValue: { minWidth: 28, textAlign: 'center', fontSize: FontSize.lg, fontWeight: '700', color: Colors.charcoal },
});
