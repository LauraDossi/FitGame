import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import 'react-native-reanimated';

import { C } from '@/constants/theme';
import { useGame } from '@/state/context';
import { GameProvider } from '@/state/GameProvider';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: C.ink, card: C.ink, border: C.line, primary: C.pri, text: C.text },
};

export default function RootLayout() {
  return (
    <GameProvider>
      <ThemeProvider value={theme}>
        <StatusBar style="light" />
        <RootStack />
      </ThemeProvider>
    </GameProvider>
  );
}

function RootStack() {
  const { ready, profile } = useGame();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  const signedIn = !!profile;
  return (
    <Stack
      screenOptions={{
        headerTransparent: false,
        // O app é todo em pé; só a arena de duelo gira para a horizontal.
        orientation: 'portrait',
        headerStyle: { backgroundColor: C.ink },
        headerTintColor: C.text,
        contentStyle: { backgroundColor: C.ink },
      }}>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="workout" options={{ title: 'Treino em andamento', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="routine/[id]" options={{ title: 'Rotina', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="mission/[type]" options={{ title: 'Missão diária', presentation: 'modal' }} />
        <Stack.Screen name="challenge/new" options={{ title: 'Novo desafio', presentation: 'modal' }} />
        <Stack.Screen name="duel/new" options={{ title: 'Novo duelo', presentation: 'modal' }} />
        <Stack.Screen
          name="duel/[id]"
          options={{ headerShown: false, gestureEnabled: false, animation: 'fade', orientation: 'landscape' }}
        />
        <Stack.Screen name="customize" options={{ title: 'Aparência do herói', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="player/[uid]" options={{ title: 'Jogador', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="bot/[id]" options={{ title: 'Atleta', headerBackTitle: 'Voltar' }} />
        <Stack.Screen name="challenge/bot/[id]" options={{ title: 'Desafiar', presentation: 'modal' }} />
        <Stack.Screen name="notifications" options={{ title: 'Convites de desafio', presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
