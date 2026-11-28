import { useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";

const weekDays = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() + index);
  return {
    key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
    number: date.getDate(),
    day: date.toLocaleDateString("en-US", { weekday: "short" }),
  };
});

export default function RoutineScreen() {
  const { routineItems, addRoutineItem, toggleRoutineItem, removeRoutineItem } = useAppData();
  const [selectedDay, setSelectedDay] = useState(weekDays[0].key);
  const [modalVisible, setModalVisible] = useState(false);
  const [newStep, setNewStep] = useState("");
  const completedCount = routineItems.filter((item) => item.completed).length;
  const completionPercent = routineItems.length
    ? Math.round((completedCount / routineItems.length) * 100)
    : 0;

  const addStep = () => {
    if (!newStep.trim()) return;
    addRoutineItem(newStep);
    setNewStep("");
    setModalVisible(false);
  };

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
        <ThemedText style={styles.headerEyebrow}>YOUR MOMENT OF CALM</ThemedText>
        <ThemedText type="title" style={styles.headerTitle}>Daily ritual</ThemedText>
        <ThemedText style={styles.headerSubtitle}>
          Small, thoughtful steps for feeling your best.
        </ThemedText>
        <ThemedText style={styles.weekLabel}>YOUR WEEK</ThemedText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.daysList}
        >
          {weekDays.map((item) => (
            <TouchableOpacity
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: selectedDay === item.key }}
              onPress={() => setSelectedDay(item.key)}
              style={[styles.dayButton, selectedDay === item.key && styles.selectedDay]}
            >
              <ThemedText style={styles.dayNumber}>{item.number}</ThemedText>
              <ThemedText style={styles.dayText}>{item.day}</ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.progressCard}>
          <View style={styles.progressHeading}>
            <View>
              <ThemedText style={styles.progressEyebrow}>TODAY'S PROGRESS</ThemedText>
              <ThemedText style={styles.progressTitle}>
                {completedCount === routineItems.length && routineItems.length > 0
                  ? "Beautifully done"
                  : "One step at a time"}
              </ThemedText>
            </View>
            <View style={styles.progressCount}>
              <ThemedText style={styles.progressCountText}>
                {completedCount}/{routineItems.length}
              </ThemedText>
            </View>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${completionPercent}%` }]} />
          </View>
          <ThemedText style={styles.progressCaption}>
            {completionPercent}% of your routine complete
          </ThemedText>
        </View>

        <View style={styles.stepsHeader}>
          <View>
            <ThemedText style={styles.sectionEyebrow}>YOUR PERSONAL PLAN</ThemedText>
            <ThemedText type="subtitle" style={styles.stepsTitle}>Routine steps</ThemedText>
          </View>
          <View style={styles.stepCount}>
            <ThemedText style={styles.stepCountText}>
              {routineItems.length} {routineItems.length === 1 ? "step" : "steps"}
            </ThemedText>
          </View>
        </View>

        {routineItems.length ? (
          routineItems.map((step, index) => (
            <View key={step.id} style={styles.stepItem}>
              <TouchableOpacity
                accessibilityRole="checkbox"
                accessibilityState={{ checked: step.completed }}
                onPress={() => toggleRoutineItem(step.id)}
                style={styles.stepToggle}
              >
                <View style={[styles.stepNumber, step.completed && styles.checked]}>
                  {step.completed ? (
                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                  ) : (
                    <ThemedText style={styles.stepNumberText}>{index + 1}</ThemedText>
                  )}
                </View>
                <View style={styles.stepCopy}>
                  <ThemedText style={[styles.stepText, step.completed && styles.completed]}>
                    {step.title}
                  </ThemedText>
                  <ThemedText style={styles.stepHint}>
                    {step.completed ? "Completed for today" : "Tap when you've completed this step"}
                  </ThemedText>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityLabel={`Remove ${step.title}`}
                accessibilityRole="button"
                onPress={() => removeRoutineItem(step.id)}
                style={styles.removeButton}
              >
                <Ionicons name="trash-outline" size={18} color="#A86472" />
              </TouchableOpacity>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="leaf-outline" size={23} color="#A86472" />
            </View>
            <ThemedText style={styles.emptyTitle}>Begin your ritual</ThemedText>
            <ThemedText style={styles.emptyText}>
              Add your first skincare step and make this routine your own.
            </ThemedText>
          </View>
        )}

        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => setModalVisible(true)}
          style={styles.addButton}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <ThemedText style={styles.addButtonText}>Add routine step</ThemedText>
        </TouchableOpacity>
      </View>

      <View style={styles.shareContainer}>
        <View style={styles.shareHeader}>
          <View style={styles.shareCopy}>
            <ThemedText style={styles.shareEyebrow}>A LITTLE INSPIRATION</ThemedText>
            <ThemedText style={styles.shareTitle}>Your ritual is uniquely yours.</ThemedText>
            <ThemedText style={styles.shareSubtitle}>Explore ideas from the Glowdrop community.</ThemedText>
          </View>
          <Image source={require("@/assets/images/eyes-amico.png")} style={styles.shareImage} />
        </View>
        <View style={styles.communityLine}>
          <Ionicons name="people-outline" size={16} color="#A86472" />
          <ThemedText style={styles.userCountText}>A community of 1.5k beauty lovers</ThemedText>
        </View>
      </View>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalIcon}>
              <Ionicons name="sparkles-outline" size={22} color="#A86472" />
            </View>
            <ThemedText type="subtitle" style={styles.modalTitle}>Add a routine step</ThemedText>
            <ThemedText style={styles.modalSubtitle}>
              Make space for one more thing that feels good.
            </ThemedText>
            <View style={styles.inputShell}>
              <Ionicons name="leaf-outline" size={18} color="#9B777B" />
              <TextInput
                accessibilityLabel="Routine step name"
                autoFocus
                onChangeText={setNewStep}
                onSubmitEditing={addStep}
                placeholder="e.g. Apply sunscreen"
                placeholderTextColor="#938987"
                style={styles.input}
                value={newStep}
              />
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={() => setModalVisible(false)}
                style={styles.cancelButton}
              >
                <ThemedText style={styles.cancelText}>Cancel</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                accessibilityRole="button"
                onPress={addStep}
                style={styles.addConfirmButton}
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <ThemedText style={styles.addButtonText}>Add step</ThemedText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { paddingBottom: 38 },
  header: { backgroundColor: "#FAF8F6", paddingHorizontal: 20, paddingTop: 52, paddingBottom: 22 },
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
  headerTitle: { color: "#292526", fontSize: 29, lineHeight: 36, fontFamily: "OutfitBold" },
  headerSubtitle: { color: "#746B68", fontSize: 14, marginTop: 4, marginBottom: 21, fontFamily: "OutfitRegular" },
  weekLabel: { color: "#A86472", fontSize: 9, letterSpacing: 1.5, marginBottom: 10, fontFamily: "OutfitSemiBold" },
  daysList: { paddingBottom: 2 },
  dayButton: {
    minWidth: 53,
    alignItems: "center",
    marginRight: 8,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#FFFFFF",
  },
  selectedDay: { borderColor: "#E8A6B2", backgroundColor: "#E8A6B2" },
  dayNumber: { color: "#51494A", fontSize: 15, fontFamily: "OutfitSemiBold" },
  dayText: { color: "#817775", fontSize: 10, marginTop: 2, fontFamily: "OutfitRegular" },
  mainContent: { paddingHorizontal: 20, paddingTop: 20 },
  progressCard: {
    padding: 17,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#F3E9E5",
  },
  progressHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  progressEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.4, fontFamily: "OutfitSemiBold" },
  progressTitle: { color: "#332D2E", fontSize: 16, marginTop: 4, fontFamily: "OutfitSemiBold" },
  progressCount: {
    minWidth: 48,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 9,
    borderRadius: 13,
    backgroundColor: "#FFFFFF",
  },
  progressCountText: { color: "#A86472", fontSize: 13, fontFamily: "OutfitSemiBold" },
  progressTrack: { height: 7, overflow: "hidden", marginTop: 16, borderRadius: 5, backgroundColor: "#E7D7D1" },
  progressFill: { height: "100%", borderRadius: 5, backgroundColor: "#C77D8C" },
  progressCaption: { color: "#817775", fontSize: 10, marginTop: 7, fontFamily: "OutfitRegular" },
  stepsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 13,
  },
  sectionEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.5, marginBottom: 3, fontFamily: "OutfitSemiBold" },
  stepsTitle: { color: "#292526", fontSize: 19, fontFamily: "OutfitSemiBold" },
  stepCount: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, backgroundColor: "#F3E8E5" },
  stepCountText: { color: "#875B63", fontSize: 10, fontFamily: "OutfitSemiBold" },
  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 76,
    marginBottom: 10,
    paddingHorizontal: 13,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.04,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  stepToggle: { flexDirection: "row", alignItems: "center", flex: 1, minHeight: 74 },
  stepNumber: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#FAF8F6",
  },
  stepNumberText: { color: "#A86472", fontSize: 12, fontFamily: "OutfitSemiBold" },
  checked: { borderColor: "#C77D8C", backgroundColor: "#C77D8C" },
  stepCopy: { flex: 1 },
  stepText: { color: "#332D2E", fontSize: 14, fontFamily: "OutfitSemiBold" },
  stepHint: { color: "#938987", fontSize: 10, marginTop: 4, fontFamily: "OutfitRegular" },
  completed: { textDecorationLine: "line-through", color: "#938987" },
  removeButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    borderRadius: 12,
    backgroundColor: "#FAF4F2",
  },
  emptyCard: { alignItems: "center", paddingHorizontal: 22, paddingVertical: 25, borderRadius: 18, backgroundColor: "#F5EEEA" },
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
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 52,
    marginTop: 7,
    borderRadius: 15,
    backgroundColor: "#C77D8C",
    shadowColor: "#C77D8C",
    shadowOpacity: 0.17,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 13, fontFamily: "OutfitSemiBold" },
  shareContainer: {
    marginHorizontal: 20,
    marginTop: 22,
    padding: 17,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#F3E9E5",
  },
  shareHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  shareCopy: { flex: 1, paddingRight: 8 },
  shareEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.4, marginBottom: 4, fontFamily: "OutfitSemiBold" },
  shareTitle: { color: "#332D2E", fontSize: 16, lineHeight: 21, marginBottom: 4, fontFamily: "OutfitSemiBold" },
  shareSubtitle: { color: "#746B68", fontSize: 11, lineHeight: 16, fontFamily: "OutfitRegular" },
  shareImage: { width: 54, height: 54, resizeMode: "contain" },
  communityLine: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 13 },
  userCountText: { color: "#746B68", fontSize: 10, fontFamily: "OutfitMedium" },
  modalBackdrop: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: "rgba(41,37,38,0.4)" },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    alignItems: "center",
    padding: 22,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
  },
  modalIcon: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: "#F8EDEF",
  },
  modalTitle: { color: "#292526", marginBottom: 4, fontFamily: "OutfitSemiBold" },
  modalSubtitle: { color: "#817775", fontSize: 12, lineHeight: 18, textAlign: "center", marginBottom: 17, fontFamily: "OutfitRegular" },
  inputShell: {
    width: "100%",
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    borderRadius: 14,
    backgroundColor: "#FAF8F6",
  },
  input: { flex: 1, minHeight: 48, color: "#292526", fontSize: 13, fontFamily: "OutfitRegular" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 9, width: "100%", marginTop: 16 },
  cancelButton: { paddingHorizontal: 15, paddingVertical: 12 },
  cancelText: { color: "#746B68", fontSize: 12, fontFamily: "OutfitMedium" },
  addConfirmButton: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 16,
    borderRadius: 13,
    backgroundColor: "#C77D8C",
  },
});
