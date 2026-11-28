import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { markOnboardingCompleted } from "@/services/onboarding";

const pages = [
  {
    title: "Discover Your Natural Glow",
    description:
      "Explore premium beauty services, skincare products and professional beauty artists.",
    image: require("@/assets/images/auth-banner.jpg"),
    eyebrow: "A MORE BEAUTIFUL YOU",
  },
  {
    title: "Your Beauty Journey Starts Here",
    description:
      "Book your favorite professionals, build your skincare routine and discover your beauty essentials.",
    image: require("@/assets/images/auth-banners.jpg"),
    eyebrow: "YOUR GLOWDROP RITUAL",
  },
];

export default function OnboardingScreen() {
  const scrollRef = useRef<ScrollView>(null);
  const { width, height } = useWindowDimensions();
  const [currentPage, setCurrentPage] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const finishOnboarding = async () => {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await markOnboardingCompleted();
      router.replace("/(auth)");
    } catch (saveError) {
      console.error("Could not save Glowdrop onboarding status.", saveError);
      setError("We couldn't save your progress. Please try again.");
      setSaving(false);
    }
  };

  const handlePageScroll = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const page = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentPage(Math.max(0, Math.min(page, pages.length - 1)));
  };

  const goToPage = (page: number) => {
    scrollRef.current?.scrollTo({ x: width * page, animated: true });
  };

  const imageHeight = Math.min(height * 0.46, 460);
  const isLastPage = currentPage === pages.length - 1;

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        contentContainerStyle={styles.carouselContent}
        scrollEnabled={!saving}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handlePageScroll}
        scrollEventThrottle={16}
      >
        {pages.map((page, index) => (
          <View key={page.title} style={[styles.page, { width }]}>
            <ImageBackground
              source={page.image}
              resizeMode="cover"
              style={[styles.hero, { height: imageHeight }]}
            >
              <View style={styles.heroShade} />
              <View style={styles.brand}>
                <View style={styles.logoFrame}>
                  <Image
                    source={require("@/assets/images/icon.png")}
                    style={styles.logo}
                  />
                </View>
                <Text style={styles.brandName}>GLOWDROP</Text>
              </View>
              <View style={styles.heroFooter}>
                <Text style={styles.pageNumber}>
                  0{index + 1} <Text style={styles.pageNumberTotal}>/ 02</Text>
                </Text>
                <View style={styles.heroRule} />
              </View>
            </ImageBackground>

            <View style={styles.copy}>
              <Text style={styles.eyebrow}>{page.eyebrow}</Text>
              <Text style={styles.title}>{page.title}</Text>
              <Text style={styles.description}>{page.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <View style={styles.pagination} accessibilityLabel="Onboarding progress">
          {pages.map((page, index) => (
            <TouchableOpacity
              key={page.title}
              accessibilityRole="button"
              accessibilityLabel={`Go to page ${index + 1}`}
              accessibilityState={{ selected: currentPage === index }}
              disabled={saving}
              onPress={() => goToPage(index)}
              style={[
                styles.paginationDot,
                currentPage === index && styles.paginationDotSelected,
              ]}
            />
          ))}
        </View>
        <View style={styles.actions}>
          {!isLastPage ? (
            <TouchableOpacity
              accessibilityRole="button"
              disabled={saving}
              onPress={finishOnboarding}
              style={styles.skipButton}
            >
              <Text style={styles.skipText}>Skip</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.skipSpacer} />
          )}
          <TouchableOpacity
            accessibilityRole="button"
            disabled={saving}
            onPress={() =>
              isLastPage ? void finishOnboarding() : goToPage(currentPage + 1)
            }
            style={[styles.primaryButton, saving && styles.disabledButton]}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.primaryText}>
                  {isLastPage ? "Get Started" : "Next"}
                </Text>
                <Ionicons
                  name={isLastPage ? "sparkles-outline" : "arrow-forward"}
                  size={18}
                  color="#FFFFFF"
                />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#FAF8F6",
  },
  page: {
    flex: 1,
  },
  carouselContent: {
    flexGrow: 1,
  },
  hero: {
    width: "100%",
    justifyContent: "space-between",
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 22,
    overflow: "hidden",
    backgroundColor: "#E8DCCB",
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(41, 37, 38, 0.16)",
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.88)",
  },
  logoFrame: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  logo: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
  brandName: {
    color: "#292526",
    fontSize: 11,
    letterSpacing: 2,
    fontFamily: "OutfitSemiBold",
  },
  heroFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pageNumber: {
    color: "#FFFFFF",
    fontSize: 13,
    letterSpacing: 1.2,
    fontFamily: "OutfitSemiBold",
  },
  pageNumberTotal: {
    color: "rgba(255,255,255,0.72)",
    fontFamily: "OutfitRegular",
  },
  heroRule: {
    width: 38,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.72)",
  },
  copy: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 16,
  },
  eyebrow: {
    marginBottom: 10,
    color: "#C77D8C",
    fontSize: 10,
    letterSpacing: 2,
    fontFamily: "OutfitSemiBold",
  },
  title: {
    color: "#292526",
    fontSize: 31,
    lineHeight: 38,
    fontFamily: "OutfitSemiBold",
  },
  description: {
    marginTop: 10,
    color: "#746B68",
    fontSize: 15,
    lineHeight: 23,
    fontFamily: "OutfitRegular",
  },
  footer: {
    paddingHorizontal: 26,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: "#FAF8F6",
  },
  error: {
    marginBottom: 10,
    color: "#963F4D",
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
    fontFamily: "OutfitMedium",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 17,
  },
  paginationDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#D8C9C4",
  },
  paginationDotSelected: {
    width: 24,
    backgroundColor: "#C77D8C",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
  },
  skipButton: {
    minWidth: 80,
    minHeight: 54,
    justifyContent: "center",
  },
  skipSpacer: {
    minWidth: 80,
  },
  skipText: {
    color: "#746B68",
    fontSize: 14,
    fontFamily: "OutfitMedium",
  },
  primaryButton: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    borderRadius: 16,
    backgroundColor: "#C77D8C",
    shadowColor: "#C77D8C",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  primaryText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: "OutfitSemiBold",
  },
  disabledButton: {
    opacity: 0.65,
  },
});
