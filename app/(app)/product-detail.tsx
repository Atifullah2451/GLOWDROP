import { router, useLocalSearchParams } from "expo-router";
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
import { beautyProducts } from "@/constants/data/products";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = beautyProducts.find((item) => item.id === id);
  const { addRoutineItem } = useAppData();

  if (!product) {
    return (
      <View style={styles.empty}>
        <ThemedText type="subtitle">Product not found.</ThemedText>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ThemedText style={styles.backText}>Go back</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity accessibilityLabel="Go back" onPress={() => router.back()} style={styles.backButton}>
        <Ionicons name="chevron-back" size={23} color="#48201A" />
        <ThemedText style={styles.backText}>Back</ThemedText>
      </TouchableOpacity>
      <Image source={product.image} style={styles.productImage} resizeMode="cover" />
      <ThemedText type="title" style={styles.productName}>{product.name}</ThemedText>
      <View style={styles.metaRow}>
        <ThemedText style={styles.price}>${product.price.toFixed(2)}</ThemedText>
        {product.rating != null ? (
          <ThemedText style={styles.rating}>★ {product.rating.toFixed(1)}</ThemedText>
        ) : null}
      </View>
      <ThemedText style={styles.skinType}>
        {product.category}
        {product.skinType ? ` | For ${product.skinType} skin` : ""}
      </ThemedText>

      <ThemedText type="subtitle" style={styles.section}>About this product</ThemedText>
      <ThemedText style={styles.description}>{product.description}</ThemedText>

      <ThemedText type="subtitle" style={styles.section}>Key benefits</ThemedText>
      {[
        ...(product.skinType
          ? [`Suitable for ${product.skinType.toLowerCase()} skin`]
          : []),
        "Easy to include in a daily skincare routine",
        "Use as directed on the product packaging",
      ].map((benefit) => (
        <View key={benefit} style={styles.benefitRow}>
          <Ionicons name="checkmark-circle-outline" size={19} color="#48201A" />
          <ThemedText style={styles.benefit}>{benefit}</ThemedText>
        </View>
      ))}

      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => {
          addRoutineItem(product.name);
          router.replace("/(tabs)/routine");
        }}
        style={styles.primaryButton}
      >
        <ThemedText style={styles.primaryText}>Add to my routine</ThemedText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 18, paddingTop: 48, paddingBottom: 35 },
  backButton: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", marginBottom: 16 },
  backText: { color: "#48201A", marginLeft: 4 },
  productImage: { width: "100%", height: 260, borderRadius: 16, backgroundColor: "#F8F5F3" },
  productName: { color: "#48201A", fontSize: 26, marginTop: 18 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  price: { color: "#48201A", fontSize: 20, fontWeight: "700" },
  rating: { color: "#51413B", fontSize: 16 },
  skinType: { color: "#51413B", marginTop: 6 },
  section: { color: "#48201A", marginTop: 24, marginBottom: 8 },
  description: { color: "#51413B", lineHeight: 23 },
  benefitRow: { flexDirection: "row", alignItems: "center", marginVertical: 5 },
  benefit: { color: "#51413B", marginLeft: 8, flex: 1 },
  primaryButton: { minHeight: 50, alignItems: "center", justifyContent: "center", backgroundColor: "#48201A", borderRadius: 10, marginTop: 28 },
  primaryText: { color: "#fff", fontWeight: "600" },
  empty: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
});
