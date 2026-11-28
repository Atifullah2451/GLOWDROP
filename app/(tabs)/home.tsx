import { useMemo, useState } from "react";
import {
  Image,
  ImageBackground,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";
import { useAuth } from "@/contexts/AuthContext";
import { beautyProducts } from "@/constants/data/products";
import type { IProfessional } from "@/constants/types/artists";

const serviceCategories = [
  { name: "Facial", tag: "Beauty & Spa", image: require("@/assets/images/service-2.png") },
  { name: "Makeup", tag: "Makeup", image: require("@/assets/images/service-1.png") },
  { name: "Manicures", tag: "Beauty & Spa", image: require("@/assets/images/service-3.png") },
  { name: "Haircut", tag: "Hairstyle", image: require("@/assets/images/service-4.png") },
  { name: "Waxing", tag: "Beauty & Spa", image: require("@/assets/images/service-5.png") },
];

const filterCategories = ["All", "Hairstyle", "Beauty & Spa", "Makeup", "Wellness"];

function imageSource(image: IProfessional["imageUrl"]) {
  return typeof image === "string" ? { uri: image } : image;
}

export default function HomeScreen() {
  const { professionals, bookmarkedArtistIds, toggleBookmark, catalogError } = useAppData();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [category, setCategory] = useState("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [highRatingOnly, setHighRatingOnly] = useState(false);

  const filteredArtists = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return professionals.filter((artist) => {
      const matchesSearch =
        !query ||
        artist.name.toLowerCase().includes(query) ||
        artist.role.toLowerCase().includes(query) ||
        artist.services.some((service) => service.name.toLowerCase().includes(query));
      const matchesCategory = category === "All" || artist.tags.includes(category);
      const matchesBookmark = !favoritesOnly || bookmarkedArtistIds.includes(String(artist.id));
      const matchesRating = !highRatingOnly || artist.rating >= 4.5;
      return matchesSearch && matchesCategory && matchesBookmark && matchesRating;
    });
  }, [bookmarkedArtistIds, category, favoritesOnly, highRatingOnly, professionals, searchQuery]);

  const popularServices = useMemo(() => {
    const seenNames = new Set<string>();
    return professionals
      .slice()
      .sort((left, right) => right.rating - left.rating)
      .flatMap((artist) =>
        artist.services.map((service) => ({ artist, service }))
      )
      .filter(({ service }) => {
        const key = service.name.trim().toLowerCase();
        if (seenNames.has(key)) return false;
        seenNames.add(key);
        return true;
      })
      .slice(0, 6);
  }, [professionals]);

  const openArtist = (artist: IProfessional) => {
    router.push({
      pathname: "/(app)/professional-detail",
      params: { id: String(artist.id) },
    });
  };

  const openCategory = (tag: string) => {
    router.push({ pathname: "/(tabs)/professionals", params: { category: tag } });
  };

  const openService = (artistId: string | number, serviceId: string | number) => {
    router.push({
      pathname: "/(app)/service-detail",
      params: { artistId: String(artistId), serviceId: String(serviceId) },
    });
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.topBar}>
          <View style={styles.brand}>
            <View style={styles.brandMark}>
              <Ionicons name="sparkles" size={16} color="#FFFFFF" />
            </View>
            <ThemedText style={styles.brandName}>GLOWDROP</ThemedText>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Open account"
            onPress={() => router.push("/(tabs)/account")}
            style={styles.accountButton}
          >
            <ThemedText style={styles.accountInitial}>
              {(user?.displayName?.charAt(0) || "G").toUpperCase()}
            </ThemedText>
          </TouchableOpacity>
        </View>
        <View style={styles.greeting}>
          <View style={styles.greetingCopy}>
            <ThemedText style={styles.greetingKicker}>A MOMENT JUST FOR YOU</ThemedText>
            <ThemedText type="title" style={styles.greetingTitle}>
              Hello, {user?.displayName?.split(" ")[0] || "beautiful"}
            </ThemedText>
            <ThemedText style={styles.greetingSubtitle}>
              Your next little luxury is waiting.
            </ThemedText>
          </View>
        </View>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="#9B777B" />
            <TextInput
              accessibilityLabel="Search artists and services"
              onChangeText={setSearchQuery}
              placeholder="Search treatments, artists..."
              placeholderTextColor="#938987"
              style={styles.searchInput}
              value={searchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity accessibilityLabel="Clear search" onPress={() => setSearchQuery("")}>
                <Ionicons name="close-circle" size={19} color="#938987" />
              </TouchableOpacity>
            ) : null}
          </View>
          <TouchableOpacity
            accessibilityLabel="Filter artists"
            accessibilityRole="button"
            onPress={() => setFilterVisible(true)}
            style={styles.filterButton}
          >
            <Ionicons name="options-outline" size={21} color="#292526" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        <ImageBackground
          source={require("@/assets/images/auth-banners.jpg")}
          imageStyle={styles.promoImage}
          style={styles.promoBanner}
        >
          <View style={styles.promoShade} />
          <View style={styles.promoCopy}>
            <View style={styles.promoTag}>
              <ThemedText style={styles.promoTagText}>THE GLOW EDIT</ThemedText>
            </View>
            <ThemedText style={styles.promoTitle}>Make room for{`\n`}yourself.</ThemedText>
            <ThemedText style={styles.promoSubtitle}>Explore a little self-care, beautifully.</ThemedText>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => openCategory("Beauty & Spa")}
              style={styles.promoButton}
            >
              <ThemedText style={styles.promoButtonText}>Explore treatments</ThemedText>
              <Ionicons name="arrow-forward" size={15} color="#292526" />
            </TouchableOpacity>
          </View>
        </ImageBackground>

        <View style={styles.section}>
          <View style={styles.sectionHeading}>
            <View>
              <ThemedText style={styles.sectionEyebrow}>FIND YOUR RITUAL</ThemedText>
              <ThemedText type="subtitle" style={styles.sectionTitle}>Browse categories</ThemedText>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => router.push("/(tabs)/professionals")}
              style={styles.roundAction}
            >
              <Ionicons name="arrow-forward" size={17} color="#6B4E50" />
            </TouchableOpacity>
          </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {serviceCategories.map((service) => (
            <TouchableOpacity
              key={service.name}
              accessibilityRole="button"
              onPress={() => openCategory(service.tag)}
              style={styles.serviceCard}
            >
              <View style={styles.serviceArt}>
                <Image source={service.image} style={styles.serviceImage} />
              </View>
              <ThemedText style={styles.serviceName}>{service.name}</ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>MOST LOVED</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Popular treatments</ThemedText>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/professionals")}
            style={styles.textAction}
          >
            <ThemedText style={styles.viewAllLink}>View all</ThemedText>
          </TouchableOpacity>
        </View>
        {popularServices.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularServices.map(({ artist, service }) => (
              <TouchableOpacity
                key={`${artist.id}-${service.id}`}
                accessibilityRole="button"
                onPress={() => openService(artist.id, service.id)}
                style={styles.popularServiceCard}
              >
                <View style={styles.popularServiceTop}>
                  <View style={styles.popularServiceIcon}>
                    <Ionicons name="sparkles-outline" size={20} color="#A86472" />
                  </View>
                  <ThemedText style={styles.popularServicePrice}>{service.price}</ThemedText>
                </View>
                <ThemedText style={styles.popularServiceName} numberOfLines={2}>
                  {service.name}
                </ThemedText>
                <ThemedText style={styles.popularServiceMeta}>{service.duration}</ThemedText>
                <View style={styles.popularServiceArtist}>
                  <ThemedText style={styles.popularServiceBy} numberOfLines={1}>
                    {artist.name}
                  </ThemedText>
                  <Ionicons name="arrow-forward" size={14} color="#A86472" />
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyCard}>
            <ThemedText style={styles.emptyText}>Treatments will appear here when available.</ThemedText>
          </View>
        )}

        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>HANDPICKED FOR YOU</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              {searchQuery || category !== "All" ? "Artists and services" : "Featured professionals"}
            </ThemedText>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/professionals")}
            style={styles.textAction}
          >
            <ThemedText style={styles.viewAllLink}>View all</ThemedText>
          </TouchableOpacity>
        </View>
        {catalogError ? <ThemedText style={styles.notice}>{catalogError}</ThemedText> : null}
        {filteredArtists.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {filteredArtists.map((artist) => {
              const isBookmarked = bookmarkedArtistIds.includes(String(artist.id));
              return (
                <View key={String(artist.id)} style={styles.artistCard}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => openArtist(artist)}
                    style={styles.artistOpen}
                  >
                    <View style={styles.artistImageWrap}>
                      <Image source={imageSource(artist.imageUrl)} style={styles.artistImage} />
                      <View style={styles.artistStatus}>
                        <ThemedText style={styles.artistStatusText}>{artist.status}</ThemedText>
                      </View>
                    </View>
                    <View style={styles.artistInfo}>
                      <View style={styles.artistTitleRow}>
                        <ThemedText style={styles.artistName} numberOfLines={1}>
                          {artist.name}
                        </ThemedText>
                        <View style={styles.artistRating}>
                          <Ionicons name="star" size={13} color="#B7864C" />
                          <ThemedText style={styles.ratingText}>{artist.rating.toFixed(1)}</ThemedText>
                        </View>
                      </View>
                      <ThemedText style={styles.artistRole} numberOfLines={1}>
                        {artist.role}
                      </ThemedText>
                      <View style={styles.artistFooter}>
                        <ThemedText style={styles.artistReviews}>
                          {artist.reviews} client reviews
                        </ThemedText>
                        <ThemedText style={styles.artistPrice}>{artist.price}</ThemedText>
                      </View>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityLabel={`${isBookmarked ? "Remove" : "Add"} ${artist.name} ${isBookmarked ? "from" : "to"} bookmarks`}
                    accessibilityRole="button"
                    onPress={() => toggleBookmark(artist.id)}
                    style={styles.bookmarkButton}
                  >
                    <Ionicons
                      name={isBookmarked ? "bookmark" : "bookmark-outline"}
                      size={18}
                      color="#A86472"
                    />
                  </TouchableOpacity>
                </View>
              );
            })}
          </ScrollView>
        ) : (
          <View style={styles.emptyCard}>
            <ThemedText style={styles.emptyText}>No artists match those filters.</ThemedText>
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("");
                setCategory("All");
                setFavoritesOnly(false);
                setHighRatingOnly(false);
              }}
            >
              <ThemedText style={styles.viewAllLink}>Clear filters</ThemedText>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>YOUR AT-HOME RITUAL</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Beauty essentials</ThemedText>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/products")}
            style={styles.textAction}
          >
            <ThemedText style={styles.viewAllLink}>View all</ThemedText>
          </TouchableOpacity>
        </View>
        <View style={styles.productsGrid}>
          {beautyProducts.map((product) => (
            <TouchableOpacity
              key={product.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: "/(app)/product-detail", params: { id: product.id } })}
              style={styles.productCard}
            >
              <View style={styles.productImageWrap}>
                <Image source={product.image} style={styles.productImage} />
                <View
                  accessibilityElementsHidden
                  style={styles.productBookmark}
                >
                  <Ionicons name="bookmark-outline" size={16} color="#A86472" />
                </View>
              </View>
              <View style={styles.productDetails}>
                <ThemedText style={styles.productMeta} numberOfLines={1}>
                  {product.category.toUpperCase()}
                </ThemedText>
                <ThemedText style={styles.productName} numberOfLines={1}>{product.name}</ThemedText>
                <View style={styles.productFooter}>
                  <ThemedText style={styles.productPrice}>${product.price.toFixed(2)}</ThemedText>
                  {product.rating != null ? (
                    <View style={styles.productRating}>
                      <Ionicons name="star" size={12} color="#B7864C" />
                      <ThemedText style={styles.productRatingText}>{product.rating.toFixed(1)}</ThemedText>
                    </View>
                  ) : null}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        </View>
      </View>

      <Modal visible={filterVisible} transparent animationType="slide" onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <ThemedText type="subtitle" style={styles.modalTitle}>Filter artists</ThemedText>
              <TouchableOpacity accessibilityLabel="Close filters" onPress={() => setFilterVisible(false)}>
                <Ionicons name="close" size={23} color="#292526" />
              </TouchableOpacity>
            </View>
            <ThemedText style={styles.filterLabel}>Service category</ThemedText>
            <View style={styles.chipContainer}>
              {filterCategories.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.chip, category === item && styles.selectedChip]}
                >
                  <ThemedText style={[styles.chipText, category === item && styles.selectedChipText]}>{item}</ThemedText>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity onPress={() => setHighRatingOnly((value) => !value)} style={styles.filterRow}>
              <ThemedText style={styles.filterLabel}>Rating 4.5 and above</ThemedText>
              <Ionicons name={highRatingOnly ? "checkbox" : "square-outline"} size={22} color="#A86472" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFavoritesOnly((value) => !value)} style={styles.filterRow}>
              <ThemedText style={styles.filterLabel}>Bookmarked artists only</ThemedText>
              <Ionicons name={favoritesOnly ? "checkbox" : "square-outline"} size={22} color="#A86472" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFilterVisible(false)} style={styles.applyButton}>
              <ThemedText style={styles.applyText}>Show {filteredArtists.length} artists</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => {
              setCategory("All");
              setFavoritesOnly(false);
              setHighRatingOnly(false);
            }} style={styles.resetButton}>
              <ThemedText style={styles.resetText}>Reset filters</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { paddingBottom: 38 },
  header: {
    backgroundColor: "#FAF8F6",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 20,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 9 },
  brandMark: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#C77D8C",
  },
  brandName: {
    color: "#292526",
    fontSize: 12,
    letterSpacing: 2,
    fontFamily: "OutfitSemiBold",
  },
  accountButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#E8DCCB",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  accountInitial: { color: "#6F4A50", fontSize: 16, fontFamily: "OutfitSemiBold" },
  greeting: { marginBottom: 18 },
  greetingCopy: { flex: 1 },
  greetingKicker: {
    color: "#A86472",
    fontSize: 10,
    letterSpacing: 1.8,
    fontFamily: "OutfitSemiBold",
    marginBottom: 4,
  },
  greetingTitle: {
    color: "#292526",
    fontSize: 29,
    lineHeight: 36,
    fontFamily: "OutfitBold",
  },
  greetingSubtitle: {
    color: "#746B68",
    fontSize: 14,
    marginTop: 4,
    fontFamily: "OutfitRegular",
  },
  searchRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  searchBox: {
    flex: 1,
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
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
  searchInput: {
    flex: 1,
    height: 48,
    color: "#292526",
    fontSize: 14,
    fontFamily: "OutfitRegular",
  },
  filterButton: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#E8A6B2",
  },
  mainContent: { paddingTop: 1 },
  promoBanner: {
    minHeight: 220,
    justifyContent: "center",
    overflow: "hidden",
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 22,
    backgroundColor: "#876B69",
  },
  promoImage: { resizeMode: "cover", borderRadius: 22 },
  promoShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(35, 29, 30, 0.43)",
  },
  promoCopy: { padding: 20, alignItems: "flex-start" },
  promoTag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 12,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.32)",
  },
  promoTagText: {
    color: "#FFFFFF",
    fontSize: 9,
    letterSpacing: 1.6,
    fontFamily: "OutfitSemiBold",
  },
  promoTitle: {
    color: "#FFFFFF",
    fontSize: 27,
    lineHeight: 32,
    fontFamily: "OutfitBold",
  },
  promoSubtitle: {
    maxWidth: 230,
    color: "#F6EFED",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
    fontFamily: "OutfitRegular",
  },
  promoButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 9,
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: "#F6E7E8",
  },
  promoButtonText: { color: "#47383A", fontSize: 11, fontFamily: "OutfitSemiBold" },
  section: { paddingHorizontal: 20, paddingTop: 27 },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 29,
    marginBottom: 13,
  },
  sectionEyebrow: {
    color: "#A86472",
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 3,
    fontFamily: "OutfitSemiBold",
  },
  sectionTitle: { color: "#292526", fontSize: 19, fontFamily: "OutfitSemiBold" },
  roundAction: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: "#F3E8E5",
  },
  serviceCard: { alignItems: "center", width: 82, marginRight: 11, paddingVertical: 3 },
  serviceArt: {
    width: 74,
    height: 74,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
    borderRadius: 24,
    backgroundColor: "#F2E5E2",
  },
  serviceImage: { width: 54, height: 54, resizeMode: "contain" },
  serviceName: {
    color: "#494143",
    fontSize: 11,
    textAlign: "center",
    fontFamily: "OutfitMedium",
  },
  viewAllLink: { color: "#A86472", fontSize: 12, fontFamily: "OutfitSemiBold" },
  textAction: { paddingVertical: 7, paddingLeft: 10 },
  popularServiceCard: {
    width: 188,
    minHeight: 163,
    padding: 15,
    marginRight: 12,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  popularServiceTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  popularServiceIcon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 13,
    backgroundColor: "#F8EDEF",
  },
  popularServicePrice: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  popularServiceName: {
    minHeight: 40,
    color: "#332D2E",
    fontSize: 15,
    lineHeight: 19,
    fontFamily: "OutfitSemiBold",
  },
  popularServiceMeta: { color: "#867C79", fontSize: 11, marginTop: 5, fontFamily: "OutfitRegular" },
  popularServiceArtist: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F2ECE8",
    paddingTop: 9,
    marginTop: 11,
  },
  popularServiceBy: {
    flex: 1,
    color: "#746B68",
    fontSize: 10,
    marginRight: 6,
    fontFamily: "OutfitMedium",
  },
  artistCard: {
    width: 248,
    marginRight: 13,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  artistOpen: { flex: 1 },
  artistImageWrap: { position: "relative" },
  artistImage: { width: "100%", height: 166, resizeMode: "cover", backgroundColor: "#F2E5E2" },
  artistStatus: {
    position: "absolute",
    left: 11,
    bottom: 11,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  artistStatusText: { color: "#80545C", fontSize: 9, fontFamily: "OutfitSemiBold" },
  artistInfo: { padding: 14 },
  artistTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  artistName: {
    flex: 1,
    color: "#292526",
    fontSize: 15,
    marginRight: 7,
    fontFamily: "OutfitSemiBold",
  },
  artistRole: { color: "#827876", fontSize: 12, marginTop: 4, fontFamily: "OutfitRegular" },
  artistFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  artistRating: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingText: { color: "#5B5150", fontSize: 11, fontFamily: "OutfitSemiBold" },
  artistReviews: { color: "#948A86", fontSize: 10, fontFamily: "OutfitRegular" },
  artistPrice: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  bookmarkButton: {
    position: "absolute",
    right: 11,
    top: 11,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.96)",
  },
  notice: { color: "#8B5C65", fontSize: 12, marginBottom: 10 },
  emptyCard: {
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#F5EEEA",
  },
  emptyText: { color: "#786D69", fontSize: 13, textAlign: "center", marginBottom: 9 },
  productCard: {
    width: "48%",
    marginBottom: 12,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  productImageWrap: { position: "relative" },
  productImage: { width: "100%", height: 124, resizeMode: "cover", backgroundColor: "#F3EAE4" },
  productBookmark: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  productDetails: { padding: 12 },
  productMeta: {
    color: "#A86472",
    fontSize: 8,
    letterSpacing: 1,
    fontFamily: "OutfitSemiBold",
  },
  productName: {
    color: "#332D2E",
    fontSize: 13,
    marginTop: 5,
    fontFamily: "OutfitSemiBold",
  },
  productFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  productPrice: { color: "#292526", fontSize: 12, fontFamily: "OutfitSemiBold" },
  productRating: { flexDirection: "row", alignItems: "center", gap: 3 },
  productRatingText: { color: "#766C69", fontSize: 10, fontFamily: "OutfitMedium" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(41,37,38,0.38)" },
  modalCard: {
    padding: 22,
    paddingBottom: 28,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    backgroundColor: "#FAF8F6",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: { color: "#292526", fontFamily: "OutfitSemiBold" },
  filterLabel: { color: "#51494A", fontSize: 13, fontFamily: "OutfitMedium" },
  chipContainer: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10, marginBottom: 18 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 20, backgroundColor: "#F0E8E2" },
  selectedChip: { backgroundColor: "#C77D8C" },
  chipText: { color: "#6E5B5D", fontSize: 12, fontFamily: "OutfitMedium" },
  selectedChipText: { color: "#FFFFFF" },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#EEE5DF",
  },
  applyButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 50,
    borderRadius: 15,
    backgroundColor: "#C77D8C",
    marginTop: 16,
  },
  applyText: { color: "#FFFFFF", fontSize: 14, fontFamily: "OutfitSemiBold" },
  resetButton: { alignItems: "center", padding: 13 },
  resetText: { color: "#A86472", fontSize: 13, fontFamily: "OutfitMedium" },
});
