import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";

export default function ServiceDetailScreen() {
  const { artistId, serviceId } = useLocalSearchParams<{
    artistId: string;
    serviceId: string;
  }>();
  const { professionals } = useAppData();
  const professional = professionals.find((artist) => String(artist.id) === artistId);
  const service = professional?.services.find((item) => String(item.id) === serviceId);

  if (!professional || !service) {
    return (
      <View style={styles.empty}>
        <ThemedText type="subtitle">This service is unavailable.</ThemedText>
        <TouchableOpacity onPress={() => router.back()} style={styles.button}>
          <ThemedText style={styles.buttonText}>Go back</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
        <Ionicons name="chevron-back" size={24} color="#48201A" />
        <ThemedText style={styles.backText}>Back</ThemedText>
      </TouchableOpacity>
      <ThemedText type="title" style={styles.title}>{service.name}</ThemedText>
      <ThemedText style={styles.artist}>with {professional.name} · {professional.role}</ThemedText>
      <View style={styles.details}>
        <ThemedText style={styles.detail}>{service.duration}</ThemedText>
        <ThemedText style={styles.detail}>{service.price}</ThemedText>
      </View>
      <ThemedText type="subtitle" style={styles.section}>About this service</ThemedText>
      <ThemedText style={styles.description}>{service.description}</ThemedText>
      <TouchableOpacity
        accessibilityRole="button"
        onPress={() =>
          router.push({
            pathname: "/(app)/booking",
            params: { artistId: String(professional.id), serviceId: String(service.id) },
          })
        }
        style={styles.button}
      >
        <ThemedText style={styles.buttonText}>Choose this service</ThemedText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 20, paddingTop: 52, paddingBottom: 40 },
  back: { flexDirection: "row", alignItems: "center", marginBottom: 28 },
  backText: { color: "#48201A", marginLeft: 4 },
  title: { color: "#48201A", fontSize: 28 },
  artist: { color: "#51413B", marginTop: 8 },
  details: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
    marginTop: 22,
    borderRadius: 12,
    backgroundColor: "#FEF3EC",
  },
  detail: { color: "#48201A", fontWeight: "600" },
  section: { marginTop: 28, marginBottom: 8, color: "#48201A" },
  description: { color: "#51413B", lineHeight: 24 },
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    borderRadius: 10,
    marginTop: 30,
    backgroundColor: "#48201A",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
});
