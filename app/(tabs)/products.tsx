import { useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { beautyProducts } from "@/constants/data/products";

export default function ProductsScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        beautyProducts.flatMap((product) =>
          product.skinType ? [product.category, product.skinType] : [product.category]
        )
      ),
    ],
    []
  );
  const products = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return beautyProducts.filter(
      (product) =>
        (selectedCategory === "All" ||
          product.category === selectedCategory ||
          product.skinType === selectedCategory) &&
        (!query ||
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.skinType?.toLowerCase().includes(query))
    );
  }, [searchQuery, selectedCategory]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Ionicons name="sparkles" size={16} color="#FFFFFF" />
          </View>
          <ThemedText style={styles.brandName}>GLOWDROP</ThemedText>
        </View>
        <ThemedText style={styles.headerEyebrow}>A LITTLE CARE, EVERY DAY</ThemedText>
        <ThemedText type="title" style={styles.title}>Beauty essentials</ThemedText>
        <ThemedText style={styles.subtitle}>
          Thoughtful skincare for your own kind of glow.
        </ThemedText>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#9B777B" />
          <TextInput
            accessibilityLabel="Search products"
            onChangeText={setSearchQuery}
            placeholder="Search products, categories or skin type"
            placeholderTextColor="#938987"
            style={styles.searchInput}
            value={searchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Clear product search"
              onPress={() => setSearchQuery("")}
            >
              <Ionicons name="close-circle" size={19} color="#938987" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.promoCard}>
        <View style={styles.promoIcon}>
          <Ionicons name="leaf-outline" size={22} color="#A86472" />
        </View>
        <View style={styles.promoCopy}>
          <ThemedText style={styles.promoEyebrow}>YOUR DAILY RITUAL</ThemedText>
          <ThemedText style={styles.promoTitle}>Care that feels like you.</ThemedText>
          <ThemedText style={styles.promoText}>
            Pair your essentials with a routine made for your skin.
          </ThemedText>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/routine")}
            style={styles.promoLink}
          >
            <ThemedText style={styles.promoLinkText}>Explore your routine</ThemedText>
            <Ionicons name="arrow-forward" size={14} color="#A86472" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.categoryHeader}>
        <View>
          <ThemedText style={styles.sectionEyebrow}>SHOP BY CATEGORY OR SKIN TYPE</ThemedText>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Find your fit</ThemedText>
        </View>
        <ThemedText style={styles.productCount}>{products.length} items</ThemedText>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            accessibilityRole="button"
            accessibilityState={{ selected: selectedCategory === category }}
            onPress={() => setSelectedCategory(category)}
            style={[
              styles.categoryChip,
              selectedCategory === category && styles.categoryChipSelected,
            ]}
          >
            <ThemedText
              style={[
                styles.categoryText,
                selectedCategory === category && styles.categoryTextSelected,
              ]}
            >
              {category}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.grid}>
        {products.map((product) => (
          <TouchableOpacity
            key={product.id}
            accessibilityRole="button"
            accessibilityLabel={`View ${product.name}, ${product.category}, $${product.price.toFixed(2)}`}
            onPress={() =>
              router.push({ pathname: "/(app)/product-detail", params: { id: product.id } })
            }
            style={styles.productCard}
          >
            <View style={styles.imageWrap}>
              <Image source={product.image} style={styles.productImage} resizeMode="contain" />
              <View style={styles.skinTypeBadge}>
                <ThemedText style={styles.skinType}>{product.category}</ThemedText>
              </View>
              {product.rating != null ? (
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={11} color="#B7864C" />
                  <ThemedText style={styles.rating}>{product.rating.toFixed(1)}</ThemedText>
                </View>
              ) : null}
            </View>
            <View style={styles.productDetails}>
              <ThemedText style={styles.productName} numberOfLines={2}>{product.name}</ThemedText>
              <ThemedText style={styles.productDescription} numberOfLines={2}>
                {product.description}
              </ThemedText>
              <View style={styles.productFooter}>
                <ThemedText style={styles.price}>${product.price.toFixed(2)}</ThemedText>
                <View style={styles.productAction}>
                  <ThemedText style={styles.productActionText}>Details</ThemedText>
                  <Ionicons name="arrow-forward" size={13} color="#A86472" />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
      {!products.length ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="search-outline" size={22} color="#A86472" />
          </View>
          <ThemedText style={styles.emptyTitle}>No products found</ThemedText>
          <ThemedText style={styles.emptyText}>
            Try a different search or choose another skin type.
          </ThemedText>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            style={styles.clearButton}
          >
            <ThemedText style={styles.clearButtonText}>Clear filters</ThemedText>
          </TouchableOpacity>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { paddingBottom: 36 },
  header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 19 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 23 },
  brandMark: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#C77D8C",
  },
  brandName: { color: "#292526", fontSize: 12, letterSpacing: 2, fontFamily: "OutfitSemiBold" },
  headerEyebrow: {
    color: "#A86472",
    fontSize: 10,
    letterSpacing: 1.8,
    marginBottom: 5,
    fontFamily: "OutfitSemiBold",
  },
  title: { color: "#292526", fontSize: 29, lineHeight: 36, fontFamily: "OutfitBold" },
  subtitle: {
    color: "#746B68",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 4,
    marginBottom: 18,
    fontFamily: "OutfitRegular",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 52,
    paddingHorizontal: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EEE5DF",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  searchInput: { flex: 1, height: 48, color: "#292526", fontSize: 14, fontFamily: "OutfitRegular" },
  promoCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 13,
    marginHorizontal: 20,
    marginTop: 6,
    padding: 17,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#F3E9E5",
  },
  promoIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
  },
  promoCopy: { flex: 1 },
  promoEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.4, fontFamily: "OutfitSemiBold" },
  promoTitle: { color: "#332D2E", fontSize: 16, marginTop: 4, fontFamily: "OutfitSemiBold" },
  promoText: { color: "#746B68", fontSize: 11, lineHeight: 16, marginTop: 3, fontFamily: "OutfitRegular" },
  promoLink: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginTop: 9 },
  promoLinkText: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 27,
    marginBottom: 12,
  },
  sectionEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.5, marginBottom: 3, fontFamily: "OutfitSemiBold" },
  sectionTitle: { color: "#292526", fontSize: 19, fontFamily: "OutfitSemiBold" },
  productCount: { color: "#8B807C", fontSize: 11, fontFamily: "OutfitMedium" },
  categoryList: { paddingHorizontal: 20, paddingBottom: 2 },
  categoryChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginRight: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#FFFFFF",
  },
  categoryChipSelected: { borderColor: "#E8A6B2", backgroundColor: "#E8A6B2" },
  categoryText: { color: "#6F6261", fontSize: 12, fontFamily: "OutfitMedium" },
  categoryTextSelected: { color: "#FFFFFF", fontFamily: "OutfitSemiBold" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 18,
  },
  productCard: {
    width: "48%",
    marginBottom: 15,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  imageWrap: {
    position: "relative",
    aspectRatio: 1.1,
    maxHeight: 156,
    backgroundColor: "#F3EAE4",
  },
  productImage: { width: "100%", height: "100%", backgroundColor: "#F3EAE4" },
  skinTypeBadge: {
    position: "absolute",
    left: 8,
    bottom: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  skinType: { color: "#80545C", fontSize: 9, fontFamily: "OutfitSemiBold" },
  ratingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  rating: { color: "#695C4E", fontSize: 10, fontFamily: "OutfitSemiBold" },
  productDetails: { padding: 12 },
  productName: {
    minHeight: 36,
    color: "#292526",
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
    fontFamily: "OutfitSemiBold",
  },
  productDescription: {
    minHeight: 30,
    color: "#8A807C",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
    fontFamily: "OutfitRegular",
  },
  productFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  price: { color: "#292526", fontSize: 13, fontFamily: "OutfitSemiBold" },
  productAction: { flexDirection: "row", alignItems: "center", gap: 4 },
  productActionText: { color: "#A86472", fontSize: 10, fontFamily: "OutfitSemiBold" },
  emptyCard: { alignItems: "center", marginHorizontal: 20, padding: 25, borderRadius: 18, backgroundColor: "#F5EEEA" },
  emptyIcon: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
    borderRadius: 16,
    backgroundColor: "#F8E4E8",
  },
  emptyTitle: { color: "#332D2E", fontSize: 15, marginBottom: 5, fontFamily: "OutfitSemiBold" },
  emptyText: { color: "#786D69", fontSize: 12, lineHeight: 18, textAlign: "center", marginBottom: 12, fontFamily: "OutfitRegular" },
  clearButton: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 12, backgroundColor: "#FFFFFF" },
  clearButtonText: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
});
