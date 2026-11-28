import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";
import type { Availability, IProfessional, IReview, IService } from "@/constants/types/artists";

function imageSource(image: IProfessional["imageUrl"]) {
  return typeof image === "string" ? { uri: image } : image;
}

function AboutContent({ professional }: { professional: IProfessional }) {
  return (
    <>
      <ThemedText type="subtitle" style={styles.sectionTitle}>About</ThemedText>
      <ThemedText style={styles.aboutText}>{professional.about}</ThemedText>
      <ThemedText type="subtitle" style={styles.sectionTitle}>Working hours</ThemedText>
      <View style={styles.panel}>
        {Object.entries(professional.availability as Availability).map(([day, hours]) => (
          <View key={day} style={styles.availabilityRow}>
            <ThemedText style={styles.detailText}>{day.charAt(0).toUpperCase() + day.slice(1)}</ThemedText>
            <ThemedText style={styles.detailText}>
              {typeof hours === "string" ? hours : `${hours.start} – ${hours.end}`}
            </ThemedText>
          </View>
        ))}
      </View>
      <ThemedText type="subtitle" style={styles.sectionTitle}>Contact</ThemedText>
      <View style={styles.panel}>
        <ThemedText style={styles.detailText}>{professional.phoneNumber}</ThemedText>
        <ThemedText style={styles.detailText}>{professional.email}</ThemedText>
        <ThemedText style={styles.detailText}>{professional.address}</ThemedText>
      </View>
    </>
  );
}

function ServicesContent({
  professional,
  services,
}: {
  professional: IProfessional;
  services: IService[];
}) {
  if (!services.length) {
    return <ThemedText style={styles.detailText}>No services are available yet.</ThemedText>;
  }
  return (
    <>
      {services.map((service) => (
        <TouchableOpacity
          key={String(service.id)}
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/(app)/service-detail",
              params: { artistId: String(professional.id), serviceId: String(service.id) },
            })
          }
          style={styles.serviceCard}
        >
          <View style={styles.serviceHeading}>
            <ThemedText style={styles.serviceName}>{service.name}</ThemedText>
            <ThemedText style={styles.servicePrice}>{service.price}</ThemedText>
          </View>
          <ThemedText style={styles.detailText}>{service.duration}</ThemedText>
          <ThemedText style={styles.description}>{service.description}</ThemedText>
          <ThemedText style={styles.selectText}>View details and select ›</ThemedText>
        </TouchableOpacity>
      ))}
    </>
  );
}

function ReviewsContent({ reviews }: { reviews: IReview[] }) {
  if (!reviews.length) return <ThemedText style={styles.detailText}>No reviews yet.</ThemedText>;
  return (
    <>
      {reviews.map((review) => (
        <View key={String(review.id)} style={styles.reviewCard}>
          <View style={styles.reviewHeader}>
            <View>
              <ThemedText style={styles.serviceName}>{review.reviewerName}</ThemedText>
              <ThemedText style={styles.detailText}>
                {new Date(review.date).toLocaleDateString()}
              </ThemedText>
            </View>
            <ThemedText style={styles.rating}>★ {review.rating}</ThemedText>
          </View>
          <ThemedText style={styles.description}>{review.comment}</ThemedText>
          {review.verified ? <ThemedText style={styles.verified}>✓ Verified visit</ThemedText> : null}
        </View>
      ))}
    </>
  );
}

export default function ProfessionalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { professionals, bookmarkedArtistIds, toggleBookmark } = useAppData();
  const [activeTab, setActiveTab] = useState<"about" | "services" | "reviews">("about");
  const professional = professionals.find((artist) => String(artist.id) === id);

  if (!professional) {
    return (
      <View style={styles.empty}>
        <ThemedText type="subtitle">Artist not found.</ThemedText>
        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <ThemedText style={styles.selectText}>Go back</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  const bookmarked = bookmarkedArtistIds.includes(String(professional.id));
  const bookSelectedService = () => {
    if (professional.services.length === 1) {
      router.push({
        pathname: "/(app)/service-detail",
        params: {
          artistId: String(professional.id),
          serviceId: String(professional.services[0].id),
        },
      });
    } else {
      setActiveTab("services");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.topBar}>
          <TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="chevron-back" size={23} color="#48201A" />
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityLabel={bookmarked ? "Remove bookmark" : "Bookmark artist"}
            onPress={() => toggleBookmark(professional.id)}
            style={styles.iconButton}
          >
            <Ionicons name={bookmarked ? "bookmark" : "bookmark-outline"} size={21} color="#48201A" />
          </TouchableOpacity>
        </View>
        <View style={styles.profile}>
          <View style={styles.profileCopy}>
            <ThemedText type="title" style={styles.name}>{professional.name}</ThemedText>
            <ThemedText style={styles.role}>{professional.role}</ThemedText>
            <ThemedText style={styles.rating}>★ {professional.rating.toFixed(1)} ({professional.reviews} reviews)</ThemedText>
            <ThemedText style={styles.profilePrice}>{professional.price}</ThemedText>
          </View>
          <Image source={imageSource(professional.imageUrl)} style={styles.profileImage} />
        </View>
      </View>

      <View style={styles.tabs}>
        {(["about", "services", "reviews"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.activeTab]}
          >
            <ThemedText style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.body}>
        {activeTab === "about" ? <AboutContent professional={professional} /> : null}
        {activeTab === "services" ? (
          <ServicesContent professional={professional} services={professional.services} />
        ) : null}
        {activeTab === "reviews" ? <ReviewsContent reviews={professional.reviewsData} /> : null}
      </View>
      <TouchableOpacity onPress={bookSelectedService} style={styles.bookButton}>
        <ThemedText style={styles.bookButtonText}>
          {professional.services.length === 1 ? "Book this service" : "Choose a service"}
        </ThemedText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 24 },
  hero: { backgroundColor: "#FEF3EC", paddingTop: 46, paddingBottom: 20 },
  topBar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16 },
  iconButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20, backgroundColor: "#fff" },
  profile: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingTop: 16 },
  profileCopy: { flex: 1, paddingRight: 10 },
  name: { color: "#48201A", fontSize: 24 },
  role: { color: "#51413B", fontSize: 16, marginTop: 6 },
  rating: { color: "#51413B", marginTop: 9 },
  profilePrice: { color: "#48201A", fontSize: 17, fontWeight: "600", marginTop: 8 },
  profileImage: { width: 128, height: 150, borderRadius: 24, backgroundColor: "#F0E3DB" },
  tabs: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#E6DFDC" },
  tab: { flex: 1, alignItems: "center", padding: 14, borderBottomWidth: 2, borderBottomColor: "transparent" },
  activeTab: { borderBottomColor: "#48201A" },
  tabText: { color: "#51413B" },
  activeTabText: { color: "#48201A", fontWeight: "600" },
  body: { padding: 18 },
  sectionTitle: { color: "#48201A", marginTop: 8, marginBottom: 10 },
  aboutText: { color: "#51413B", lineHeight: 23, marginBottom: 16 },
  panel: { padding: 14, backgroundColor: "#F8F5F3", borderRadius: 10, marginBottom: 16 },
  availabilityRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  detailText: { color: "#51413B", lineHeight: 22 },
  serviceCard: { padding: 15, backgroundColor: "#F8F5F3", borderRadius: 12, marginBottom: 12 },
  serviceHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  serviceName: { color: "#29211E", fontSize: 16, fontWeight: "600" },
  servicePrice: { color: "#48201A", fontWeight: "700" },
  description: { color: "#51413B", lineHeight: 21, marginTop: 6 },
  selectText: { color: "#48201A", fontWeight: "600", marginTop: 12 },
  reviewCard: { padding: 15, backgroundColor: "#F8F5F3", borderRadius: 12, marginBottom: 12 },
  reviewHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  verified: { color: "#22613D", fontSize: 12, marginTop: 8 },
  bookButton: { alignItems: "center", justifyContent: "center", minHeight: 50, marginHorizontal: 18, borderRadius: 10, backgroundColor: "#48201A" },
  bookButtonText: { color: "#fff", fontWeight: "600" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  backLink: { marginTop: 12 },
});
