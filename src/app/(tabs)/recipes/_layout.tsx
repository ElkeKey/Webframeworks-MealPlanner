import { Stack } from 'expo-router';

export const unstable_settings = {
  initialRouteName: "index",
};

export default function RecipesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen
        name="new"
        options={{
          headerTitle: '',
          headerTransparent: false,
          headerShadowVisible: false,
          headerStyle: { backgroundColor: '#FAF9FF' },
          headerTintColor: '#8A88A3',
          headerBackButtonDisplayMode: 'minimal',
        }}
      />
    </Stack>
  );
}