import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#F8F4EA' },
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: '#F8F4EA' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Artistrí' }} />
        <Stack.Screen name="discover/index" options={{ title: 'Discover' }} />
        <Stack.Screen name="creator/index" options={{ title: 'Creator' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
