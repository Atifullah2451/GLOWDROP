import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/contexts/AuthContext";
import { hasCompletedOnboarding } from "@/services/onboarding";

export default function AppEntryScreen() {
  const { authReady, user } = useAuth();
  const [storageError, setStorageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!authReady) return;

    let active = true;
    setStorageError(false);
    void hasCompletedOnboarding()
      .then((completed) => {
        if (!active) return;
        if (!completed) {
          router.replace("/onboarding");
        } else if (user) {
          router.replace("/(tabs)/home");
        } else {
          router.replace("/(auth)");
        }
      })
      .catch((error: unknown) => {
        console.error("Could not check Glowdrop onboarding status.", error);
        if (active) setStorageError(true);
      });

    return () => {
      active = false;
    };
  }, [authReady, retryCount, user]);

  if (storageError) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.message}>
          <Text style={styles.title}>A moment, please</Text>
          <Text style={styles.description}>
            Glowdrop could not check your onboarding status. Please try again.
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setRetryCount((count) => count + 1)}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color="#C77D8C" />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FAF8F6",
  },
  screen: {
    flex: 1,
    justifyContent: "center",
    padding: 28,
    backgroundColor: "#FAF8F6",
  },
  message: {
    alignItems: "center",
    padding: 28,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
  },
  title: {
    color: "#292526",
    fontSize: 24,
    textAlign: "center",
    fontFamily: "OutfitSemiBold",
  },
  description: {
    marginTop: 10,
    color: "#746B68",
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    fontFamily: "OutfitRegular",
  },
  button: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
    marginTop: 22,
    borderRadius: 14,
    backgroundColor: "#C77D8C",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: "OutfitSemiBold",
  },
});
