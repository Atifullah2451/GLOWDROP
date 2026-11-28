import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from "react";
import "react-native-reanimated";
import { useColorScheme } from "@/hooks/useColorScheme";
import { PaperProvider } from "react-native-paper";
import { AppDataProvider } from "@/contexts/AppDataContext";
import { AuthProvider } from "@/contexts/AuthContext";

export const unstable_settings = {
  initialRouteName: "index",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    OpenSansRegular: require("../assets/fonts/OpenSansRegular.ttf"),
    OpenSansSemiBold: require("../assets/fonts/OpenSansSemiBold.ttf"),
    OpenSansBold: require("../assets/fonts/OpenSansBold.ttf"),
    OpenSansMedium: require("../assets/fonts/OpenSansMedium.ttf"),
    OutfitRegular: require("../assets/fonts/OutfitRegular.ttf"),
    OutfitSemiBold: require("../assets/fonts/OutfitSemiBold.ttf"),
    OutfitBold: require("../assets/fonts/OutfitBold.ttf"),
    OutfitMedium: require("../assets/fonts/OutfitMedium.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <PaperProvider>
        <AuthProvider>
          <AppDataProvider>
            <Stack>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="(app)" options={{ headerShown: false }} />
              <Stack.Screen name="+not-found" />
            </Stack>
          </AppDataProvider>
        </AuthProvider>
      </PaperProvider>
    </ThemeProvider>
  );
}
