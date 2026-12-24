import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';

import { LoadingState } from '@/components/ui';
import { Colors } from '@/constants/theme';
import { useAppStore } from '@/store/appStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const hydrate = useAppStore((state) => state.hydrate);
  const hydrated = useAppStore((state) => state.hydrated);
  const onboardingComplete = useAppStore((state) => state.settings.onboardingComplete);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    hydrate().finally(() => {
      SplashScreen.hideAsync();
    });
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    const onOnboarding = segments[0] === 'onboarding';
    if (!onboardingComplete && !onOnboarding) {
      router.replace('/onboarding');
    }
    if (onboardingComplete && onOnboarding) {
      router.replace('/');
    }
  }, [hydrated, onboardingComplete, router, segments]);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.cream }}>
        <LoadingState />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.cream },
          headerTintColor: Colors.forest,
          headerTitleStyle: { color: Colors.charcoal, fontWeight: '700' },
          contentStyle: { backgroundColor: Colors.cream },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="recipe/[id]" options={{ title: 'Recipe' }} />
        <Stack.Screen name="cook/[id]" options={{ title: 'Cook mode', headerShown: false }} />
        <Stack.Screen name="add-meal" options={{ title: 'Add meal' }} />
        <Stack.Screen name="choose-day" options={{ title: 'Choose a day' }} />
        <Stack.Screen name="pantry-form" options={{ title: 'Pantry item' }} />
        <Stack.Screen name="shopping-item" options={{ title: 'Shopping item' }} />
      </Stack>
    </>
  );
}
