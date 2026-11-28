import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen name="routine-form" options={{ headerShown: false }} />
      <Stack.Screen
        name="professional-detail"
        options={{
          title: "Professional Detail",
          headerShown: false,
        }}
      />
      <Stack.Screen name="service-detail" options={{ headerShown: false }} />
      <Stack.Screen name="booking" options={{ headerShown: false }} />
      <Stack.Screen name="product-form" options={{ headerShown: false }} />
      <Stack.Screen name="product-detail" options={{ headerShown: false }} />
    </Stack>
  );
}
