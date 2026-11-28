import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { useAppData } from "@/contexts/AppDataContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  createAppointment,
  getBookedTimesForDate,
} from "@/services/appointments";

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSlots(date: string, professionalHours: unknown, duration: string) {
  if (
    !professionalHours ||
    typeof professionalHours !== "object" ||
    !("start" in professionalHours) ||
    !("end" in professionalHours)
  ) {
    return [];
  }
  const start = professionalHours.start;
  const end = professionalHours.end;
  if (typeof start !== "string" || typeof end !== "string") return [];
  const startHour = Number(start.split(":")[0]);
  const endHour = Number(end.split(":")[0]);
  if (!Number.isFinite(startHour) || !Number.isFinite(endHour)) return [];

  const durationMinutes = Number(duration.match(/\d+/)?.[0] ?? 60);
  const durationHours = Math.max(1, Math.ceil(durationMinutes / 60));
  const now = new Date();
  return Array.from(
    { length: Math.max(0, endHour - startHour - durationHours + 1) },
    (_, index) => {
      const hour = startHour + index;
      return `${String(hour).padStart(2, "0")}:00`;
    }
  ).filter(
    (time) =>
      date !== localDateKey(now) ||
      time > `${String(now.getHours()).padStart(2, "0")}:00`
  );
}

export default function BookingScreen() {
  const { artistId, serviceId } = useLocalSearchParams<{
    artistId: string;
    serviceId: string;
  }>();
  const { professionals } = useAppData();
  const { user } = useAuth();
  const professional = professionals.find((artist) => String(artist.id) === artistId);
  const service = professional?.services.find((item) => String(item.id) === serviceId);
  const dates = useMemo(
    () => Array.from({ length: 14 }, (_, offset) => {
      const date = new Date();
      date.setDate(date.getDate() + offset);
      return date;
    }),
    []
  );
  const [selectedDate, setSelectedDate] = useState(localDateKey(new Date()));
  const [selectedTime, setSelectedTime] = useState("");
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);
  const [customerName, setCustomerName] = useState(user?.displayName ?? "");
  const [customerEmail, setCustomerEmail] = useState(user?.email ?? "");
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [confirmationId, setConfirmationId] = useState("");

  useEffect(() => {
    if (!professional || !selectedDate) return;
    let active = true;
    setError("");
    if (!user) {
      setBookedTimes([]);
      setLoadingSlots(false);
      return () => {
        active = false;
      };
    }
    setLoadingSlots(true);
    setSelectedTime("");
    getBookedTimesForDate(selectedDate, String(professional.id))
      .then((times) => {
        if (active) setBookedTimes(times);
      })
      .catch((slotError: unknown) => {
        if (!active) return;
        setError(slotError instanceof Error ? slotError.message : "Could not load available times.");
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [professional, selectedDate, user]);

  useEffect(() => {
    if (!customerName && user?.displayName) setCustomerName(user.displayName);
    if (!customerEmail && user?.email) setCustomerEmail(user.email);
  }, [customerEmail, customerName, user]);

  const weekday = useMemo(() => {
    const date = new Date(`${selectedDate}T12:00:00`);
    return date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
  }, [selectedDate]);
  const hours = professional?.availability[weekday];
  const availableSlots = getSlots(
    selectedDate,
    hours,
    service?.duration ?? "60 min"
  ).filter(
    (time) => !bookedTimes.includes(time)
  );

  const confirmBooking = async () => {
    setError("");
    if (!user) {
      setError("Sign in to save an appointment to your account.");
      return;
    }
    if (!professional || !service) {
      setError("Select an available service before booking.");
      return;
    }
    const normalizedEmail = customerEmail.trim();
    if (!customerName.trim()) {
      setError("Enter your name to continue.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!selectedTime || bookedTimes.includes(selectedTime)) {
      setError("Choose an available appointment time.");
      return;
    }

    setSaving(true);
    try {
      const id = await createAppointment({
        userId: user.uid,
        customerName: customerName.trim(),
        customerEmail: normalizedEmail,
        artistId: String(professional.id),
        artistName: professional.name,
        serviceName: service.name,
        serviceDescription: service.description,
        servicePrice: service.price,
        serviceDuration: service.duration,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
      });
      setConfirmationId(id);
    } catch (bookingError) {
      setError(bookingError instanceof Error ? bookingError.message : "Could not save your booking.");
    } finally {
      setSaving(false);
    }
  };

  if (confirmationId) {
    return (
      <View style={styles.confirmation}>
        <ThemedText type="title" style={styles.heading}>Booking confirmed</ThemedText>
        <ThemedText style={styles.copy}>
          {service?.name} with {professional?.name} on {selectedDate} at {selectedTime}.
        </ThemedText>
        <ThemedText style={styles.reference}>Reference: {confirmationId}</ThemedText>
        <TouchableOpacity onPress={() => router.replace("/(tabs)/account")} style={styles.primary}>
          <ThemedText style={styles.primaryText}>View my account</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  if (!professional || !service) {
    return (
      <View style={styles.confirmation}>
        <ThemedText type="subtitle">The selected service could not be found.</ThemedText>
        <TouchableOpacity onPress={() => router.back()} style={styles.primary}>
          <ThemedText style={styles.primaryText}>Go back</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  const dateLabels = dates.map((date) => ({
    key: localDateKey(date),
    label: date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
  }));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.back()} style={styles.back}>
        <ThemedText style={styles.backText}>‹  Back to service</ThemedText>
      </TouchableOpacity>
      <ThemedText type="title" style={styles.heading}>Book appointment</ThemedText>
      <View style={styles.summary}>
        <ThemedText style={styles.summaryName}>{service.name}</ThemedText>
        <ThemedText style={styles.summaryText}>with {professional.name}</ThemedText>
        <ThemedText style={styles.summaryText}>
          {service.duration} · {service.price}
        </ThemedText>
      </View>

      <ThemedText type="subtitle" style={styles.section}>Choose a date</ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {dateLabels.map((date) => (
          <TouchableOpacity
            key={date.key}
            onPress={() => setSelectedDate(date.key)}
            style={[styles.dateChip, selectedDate === date.key && styles.selectedChip]}
          >
            <ThemedText style={[styles.chipText, selectedDate === date.key && styles.selectedText]}>
              {date.label}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ThemedText type="subtitle" style={styles.section}>Available times</ThemedText>
      {!user ? (
        <ThemedText style={styles.muted}>Sign in to check available times and book this service.</ThemedText>
      ) : loadingSlots ? (
        <ActivityIndicator color="#48201A" />
      ) : availableSlots.length ? (
        <View style={styles.slots}>
          {availableSlots.map((time) => (
            <TouchableOpacity
              key={time}
              onPress={() => setSelectedTime(time)}
              style={[styles.timeChip, selectedTime === time && styles.selectedChip]}
            >
              <ThemedText style={[styles.chipText, selectedTime === time && styles.selectedText]}>
                {time}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <ThemedText style={styles.muted}>
          {error || "No times are available on this date. Try another day."}
        </ThemedText>
      )}

      <ThemedText type="subtitle" style={styles.section}>Your details</ThemedText>
      <TextInput
        accessibilityLabel="Your name"
        placeholder="Full name"
        placeholderTextColor="#76645D"
        value={customerName}
        onChangeText={setCustomerName}
        style={styles.input}
      />
      <TextInput
        accessibilityLabel="Email address"
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="Email address"
        placeholderTextColor="#76645D"
        value={customerEmail}
        onChangeText={setCustomerEmail}
        style={styles.input}
      />
      {!user ? (
        <TouchableOpacity onPress={() => router.push("/(auth)")}>
          <ThemedText style={styles.signIn}>Sign in to save your appointment</ThemedText>
        </TouchableOpacity>
      ) : null}
      {error ? <ThemedText style={styles.error}>{error}</ThemedText> : null}
      <TouchableOpacity
        accessibilityRole="button"
        disabled={saving || loadingSlots || !user}
        onPress={confirmBooking}
        style={[styles.primary, (saving || loadingSlots || !user) && styles.disabled]}
      >
        {saving ? <ActivityIndicator color="#fff" /> : <ThemedText style={styles.primaryText}>Confirm booking</ThemedText>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  content: { padding: 20, paddingTop: 50, paddingBottom: 44 },
  back: { marginBottom: 18 },
  backText: { color: "#48201A", fontWeight: "600" },
  heading: { color: "#48201A", fontSize: 27 },
  summary: { backgroundColor: "#FEF3EC", padding: 16, borderRadius: 12, marginTop: 18 },
  summaryName: { color: "#48201A", fontWeight: "700", fontSize: 17 },
  summaryText: { color: "#51413B", marginTop: 4 },
  section: { color: "#48201A", marginTop: 24, marginBottom: 10 },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#F4EFEC",
  },
  selectedChip: { backgroundColor: "#48201A" },
  chipText: { color: "#48201A", fontSize: 13 },
  selectedText: { color: "#fff" },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  timeChip: { minWidth: 70, alignItems: "center", padding: 10, borderRadius: 9, backgroundColor: "#F4EFEC" },
  muted: { color: "#51413B", paddingVertical: 8 },
  input: { borderWidth: 1, borderColor: "#D8C6BE", borderRadius: 10, paddingHorizontal: 14, height: 48, color: "#29211E", marginBottom: 10 },
  signIn: { color: "#48201A", textDecorationLine: "underline", marginVertical: 8 },
  error: { color: "#A32020", marginTop: 8 },
  primary: { minHeight: 50, alignItems: "center", justifyContent: "center", backgroundColor: "#48201A", borderRadius: 10, marginTop: 18 },
  primaryText: { color: "#fff", fontWeight: "600" },
  disabled: { opacity: 0.55 },
  confirmation: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  copy: { color: "#51413B", lineHeight: 24, marginTop: 16 },
  reference: { color: "#51413B", marginTop: 14, fontSize: 12 },
});
