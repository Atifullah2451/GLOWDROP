import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";
import type { IProfessional } from "@/constants/types/artists";

const categories = ["All", "Hairstyle", "Beauty & Spa", "Makeup", "Wellness"];

function imageSource(image: IProfessional["imageUrl"]) {
  return typeof image === "string" ? { uri: image } : image;
}

export default function ProfessionalsScreen() {
  const { category: routeCategory } = useLocalSearchParams<{ category?: string }>();
  const { professionals, bookmarkedArtistIds, toggleBookmark, catalogError } = useAppData();
  const [selectedCategory, setSelectedCategory] = useState(routeCategory || "All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (routeCategory && categories.includes(routeCategory)) setSelectedCategory(routeCategory);
  }, [routeCategory]);

  const filteredArtists = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return professionals.filter((artist) => {
      const matchesCategory =
        selectedCategory === "All" || artist.tags.includes(selectedCategory);
      const matchesSearch =
        !query ||
        artist.name.toLowerCase().includes(query) ||
        artist.role.toLowerCase().includes(query) ||
        artist.services.some((service) => service.name.toLowerCase().includes(query));
      return matchesCategory && matchesSearch;
    });
  }, [professionals, searchQuery, selectedCategory]);

  const openArtist = (artist: IProfessional) => {
    router.push({
      pathname: "/(app)/professional-detail",
      params: { id: String(artist.id) },
    });
  };

  const renderArtist = (artist: IProfessional, popular = false) => {
    const bookmarked = bookmarkedArtistIds.includes(String(artist.id));
    return (
      <View key={String(artist.id)} style={popular ? styles.popularCard : styles.artistCard}>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => openArtist(artist)}
          style={popular ? styles.popularOpen : styles.artistOpen}
        >
          {popular ? (
            <View style={styles.popularImageWrap}>
              <Image source={imageSource(artist.imageUrl)} style={styles.popularImage} />
              <View style={styles.popularStatus}>
                <ThemedText style={styles.popularStatusText}>{artist.status}</ThemedText>
              </View>
            </View>
          ) : (
            <Image source={imageSource(artist.imageUrl)} style={styles.artistImage} />
          )}
          <View style={popular ? styles.popularInfo : styles.artistInfo}>
            <View style={styles.artistTitleRow}>
              <ThemedText numberOfLines={1} style={popular ? styles.popularName : styles.artistName}>
                {artist.name}
              </ThemedText>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color="#B7864C" />
                <ThemedText style={styles.rating}>{artist.rating.toFixed(1)}</ThemedText>
              </View>
            </View>
            <ThemedText numberOfLines={1} style={styles.role}>{artist.role}</ThemedText>
            {popular ? (
              <ThemedText style={styles.popularMeta}>
                {artist.reviews} client reviews
              </ThemedText>
            ) : (
              <>
                <View style={styles.artistFooter}>
                  <View style={styles.serviceCountRow}>
                    <Ionicons name="sparkles-outline" size={13} color="#A86472" />
                    <ThemedText style={styles.serviceCount}>
                      {artist.services.length} {artist.services.length === 1 ? "service" : "services"}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.price}>{artist.price}</ThemedText>
                </View>
                <View style={styles.profileAction}>
                  <ThemedText style={styles.profileActionText}>View profile</ThemedText>
                  <Ionicons name="arrow-forward" size={14} color="#A86472" />
                </View>
              </>
            )}
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityLabel={`${bookmarked ? "Remove" : "Add"} ${artist.name} ${bookmarked ? "from" : "to"} bookmarks`}
          accessibilityRole="button"
          onPress={() => toggleBookmark(artist.id)}
          style={[styles.bookmarkButton, popular && styles.popularBookmark]}
        >
          <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={18} color="#A86472" />
        </TouchableOpacity>
      </View>
    );
  };

  const popularArtists = professionals.filter(
    (artist) => artist.status === "Top Rated" || artist.status === "Most Rated"
  );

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
        <ThemedText style={styles.headerEyebrow}>MEET YOUR BEAUTY EXPERT</ThemedText>
        <ThemedText type="title" style={styles.title}>Find your artist</ThemedText>
        <ThemedText style={styles.subtitle}>
          Thoughtful care, from people who love what they do.
        </ThemedText>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#9B777B" />
          <TextInput
            accessibilityLabel="Search artists and services"
            onChangeText={setSearchQuery}
            placeholder="Search by artist or treatment"
            placeholderTextColor="#938987"
            style={styles.searchInput}
            value={searchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery("")} accessibilityLabel="Clear search">
              <Ionicons name="close-circle" size={19} color="#938987" />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      <View style={styles.categorySection}>
        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>EXPLORE BY SPECIALTY</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Find your specialty</ThemedText>
          </View>
          <Ionicons name="options-outline" size={19} color="#A86472" />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedCategory === category }}
              onPress={() => setSelectedCategory(category)}
              style={[styles.categoryButton, selectedCategory === category && styles.selectedCategory]}
            >
              <ThemedText style={[styles.categoryText, selectedCategory === category && styles.selectedText]}>
                {category}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>COMMUNITY FAVORITES</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>Popular artists</ThemedText>
          </View>
          <Ionicons name="heart-outline" size={19} color="#C77D8C" />
        </View>
        {popularArtists.length ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {popularArtists.map((artist) => renderArtist(artist, true))}
          </ScrollView>
        ) : (
          <View style={styles.emptyCard}>
            <ThemedText style={styles.emptyText}>Featured artists will appear here soon.</ThemedText>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.resultsHeading}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>CURATED FOR YOU</ThemedText>
            <ThemedText type="subtitle" style={styles.sectionTitle}>All professionals</ThemedText>
          </View>
          <View style={styles.resultCount}>
            <ThemedText style={styles.resultCountText}>{filteredArtists.length} artists</ThemedText>
          </View>
        </View>
        {catalogError ? (
          <View style={styles.notice}>
            <Ionicons name="information-circle-outline" size={18} color="#A86472" />
            <ThemedText style={styles.noticeText}>{catalogError}</ThemedText>
          </View>
        ) : null}
        {!professionals.length && !catalogError ? (
          <View style={styles.loadingState}>
            <ActivityIndicator color="#C77D8C" />
            <ThemedText style={styles.loadingText}>Finding your beauty experts...</ThemedText>
          </View>
        ) : null}
        {filteredArtists.length ? (
          filteredArtists.map((artist) => renderArtist(artist))
        ) : professionals.length || catalogError ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="search-outline" size={23} color="#A86472" />
            </View>
            <ThemedText style={styles.emptyTitle}>No artists found</ThemedText>
            <ThemedText style={styles.emptyText}>
              Try another name or specialty to find your perfect match.
            </ThemedText>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              style={styles.clearButton}
            >
              <ThemedText style={styles.clearButtonText}>Clear search and filters</ThemedText>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { paddingBottom: 36 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 20,
    backgroundColor: "#FAF8F6",
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 23 },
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
  headerEyebrow: {
    color: "#A86472",
    fontSize: 10,
    letterSpacing: 1.8,
    marginBottom: 5,
    fontFamily: "OutfitSemiBold",
  },
  title: {
    color: "#292526",
    fontSize: 29,
    lineHeight: 36,
    fontFamily: "OutfitBold",
  },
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
  searchInput: {
    flex: 1,
    color: "#292526",
    height: 48,
    fontSize: 14,
    fontFamily: "OutfitRegular",
  },
  categorySection: { paddingTop: 4 },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  resultsHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionEyebrow: {
    color: "#A86472",
    fontSize: 9,
    letterSpacing: 1.5,
    marginBottom: 3,
    fontFamily: "OutfitSemiBold",
  },
  sectionTitle: { color: "#292526", fontSize: 19, fontFamily: "OutfitSemiBold" },
  categories: { paddingHorizontal: 20, paddingBottom: 2 },
  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#FFFFFF",
  },
  selectedCategory: { borderColor: "#E8A6B2", backgroundColor: "#E8A6B2" },
  categoryText: { color: "#6F6261", fontSize: 12, fontFamily: "OutfitMedium" },
  selectedText: { color: "#FFFFFF", fontFamily: "OutfitSemiBold" },
  section: { paddingTop: 28 },
  popularCard: {
    width: 166,
    marginLeft: 20,
    borderRadius: 19,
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
  popularOpen: { width: "100%" },
  popularImageWrap: { position: "relative" },
  popularImage: { width: "100%", height: 132, resizeMode: "cover", backgroundColor: "#F2E5E2" },
  popularStatus: {
    position: "absolute",
    left: 9,
    bottom: 9,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  popularStatusText: { color: "#80545C", fontSize: 9, fontFamily: "OutfitSemiBold" },
  popularInfo: { padding: 11 },
  popularName: {
    flex: 1,
    color: "#292526",
    fontSize: 13,
    marginRight: 4,
    fontFamily: "OutfitSemiBold",
  },
  popularMeta: { color: "#918683", fontSize: 10, marginTop: 5, fontFamily: "OutfitRegular" },
  popularBookmark: { right: 8, top: 8, width: 32, height: 32, borderRadius: 16 },
  artistCard: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 133,
    marginHorizontal: 20,
    marginBottom: 13,
    padding: 10,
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
  artistOpen: { flex: 1, flexDirection: "row", alignItems: "center" },
  artistImage: {
    width: 88,
    height: 111,
    borderRadius: 13,
    backgroundColor: "#F2E5E2",
  },
  artistInfo: { flex: 1, marginLeft: 13, paddingRight: 31 },
  artistTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  artistName: {
    flex: 1,
    color: "#292526",
    fontSize: 14,
    marginRight: 4,
    fontFamily: "OutfitSemiBold",
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: "#F8F2E9",
  },
  rating: { color: "#695C4E", fontSize: 10, fontFamily: "OutfitSemiBold" },
  role: { color: "#827876", fontSize: 12, marginTop: 5, fontFamily: "OutfitRegular" },
  artistFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
  },
  serviceCountRow: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  price: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  serviceCount: { color: "#817775", fontSize: 10, fontFamily: "OutfitMedium" },
  profileAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 9,
  },
  profileActionText: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  bookmarkButton: {
    position: "absolute",
    right: 9,
    top: 9,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "#FAF8F6",
  },
  resultCount: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: "#F3E8E5",
  },
  resultCountText: { color: "#875B63", fontSize: 10, fontFamily: "OutfitSemiBold" },
  notice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: "#F8EDEF",
  },
  noticeText: { flex: 1, color: "#80545C", fontSize: 12, lineHeight: 18 },
  loadingState: { alignItems: "center", paddingVertical: 28 },
  loadingText: { color: "#827876", fontSize: 12, marginTop: 9, fontFamily: "OutfitRegular" },
  emptyCard: {
    alignItems: "center",
    marginHorizontal: 20,
    paddingHorizontal: 22,
    paddingVertical: 25,
    borderRadius: 18,
    backgroundColor: "#F5EEEA",
  },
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
  emptyText: {
    color: "#786D69",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginBottom: 12,
    fontFamily: "OutfitRegular",
  },
  clearButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  clearButtonText: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
});
