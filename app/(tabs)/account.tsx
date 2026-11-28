import { useCallback, useEffect, useState } from "react";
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
import { router, useFocusEffect } from "expo-router";
import { signOut, updateProfile } from "firebase/auth";
import { ThemedText } from "@/components/ThemedText";
import { useAuth } from "@/contexts/AuthContext";
import { auth } from "@/firebaseAuth";
import { firebaseConfigured } from "@/firebaseconfig";
import {
  getAppointmentsForUser,
  type Appointment,
} from "@/services/appointments";
import { isValidContactNumber } from "@/services/authValidation";
import { getFirebaseErrorMessage } from "@/services/firebaseErrors";
import { updateUserProfile } from "@/services/userProfiles";

export default function AccountScreen() {
  const {
    user,
    authReady,
    profile,
    profileReady,
    profileError,
    refreshProfile,
  } = useAuth();
  const [bookings, setBookings] = useState<Appointment[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [error, setError] = useState("");
  const [profileActionError, setProfileActionError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [fullName, setFullName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setFullName(profile?.fullName ?? "");
    setContactNumber(profile?.contactNumber ?? "");
  }, [profile]);

  const loadBookings = useCallback(async () => {
    if (!user || !firebaseConfigured) {
      setBookings([]);
      return;
    }
    setLoadingBookings(true);
    setError("");
    try {
      setBookings(await getAppointmentsForUser(user.uid));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load booking history.");
    } finally {
      setLoadingBookings(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      void loadBookings();
      if (user && firebaseConfigured) {
        void refreshProfile(user.uid).catch((loadError: unknown) => {
          setProfileActionError(getFirebaseErrorMessage(loadError));
        });
      }
    }, [loadBookings, refreshProfile, user])
  );

  const handleProfileSave = async () => {
    const normalizedName = fullName.trim();
    const normalizedContact = contactNumber.trim();
    if (!normalizedName) {
      setProfileActionError("Enter your full name.");
      return;
    }
    if (normalizedName.length > 100) {
      setProfileActionError("Full name must be 100 characters or fewer.");
      return;
    }
    if (!isValidContactNumber(normalizedContact)) {
      setProfileActionError("Enter a valid contact number with 7 to 15 digits.");
      return;
    }
    if (!user) return;

    setSavingProfile(true);
    setProfileActionError("");
    setProfileMessage("");
    try {
      await updateUserProfile(user.uid, {
        fullName: normalizedName,
        contactNumber: normalizedContact,
      });
      await refreshProfile(user.uid);
      setEditingProfile(false);
      if (auth?.currentUser?.uid === user.uid) {
        try {
          await updateProfile(auth.currentUser, { displayName: normalizedName });
        } catch (syncError) {
          setProfileActionError(
            `Your profile was saved, but the sign-in display name could not be updated: ${getFirebaseErrorMessage(syncError)}`
          );
          return;
        }
      }
      setProfileMessage("Your profile has been updated.");
    } catch (saveError) {
      setProfileActionError(getFirebaseErrorMessage(saveError));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    setSigningOut(true);
    setError("");
    try {
      await signOut(auth);
      router.replace("/(auth)");
    } catch (signOutError) {
      setError(signOutError instanceof Error ? signOutError.message : "Could not sign out.");
    } finally {
      setSigningOut(false);
    }
  };

  if (!authReady) {
    return <ActivityIndicator style={styles.loading} color="#48201A" />;
  }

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
        <ThemedText style={styles.headerEyebrow}>YOUR PERSONAL SPACE</ThemedText>
        <ThemedText type="title" style={styles.title}>My account</ThemedText>
        <ThemedText style={styles.subtitle}>Your profile, visits and beauty moments.</ThemedText>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <View style={styles.avatarFrame}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <ThemedText style={styles.avatarText}>
                  {(profile?.fullName || user?.email || "G").charAt(0).toUpperCase()}
                </ThemedText>
              </View>
            )}
          </View>
          <View style={styles.profileInfo}>
            <ThemedText type="subtitle" style={styles.name} numberOfLines={1}>
              {profile?.fullName || (user ? "Glowdrop member" : "Browsing as guest")}
            </ThemedText>
            <ThemedText style={styles.email} numberOfLines={2}>
              {profile?.email || user?.email || "Sign in to sync your bookings"}
            </ThemedText>
          </View>
          {user ? (
            <View style={styles.memberBadge}>
              <Ionicons name="checkmark-circle" size={15} color="#A86472" />
            </View>
          ) : null}
        </View>

        {user && firebaseConfigured ? (
          <View style={styles.profileActions}>
            {profileReady ? null : (
              <View style={styles.profileLoading}>
                <ActivityIndicator color="#C77D8C" />
                <ThemedText style={styles.loadingText}>Loading your profile...</ThemedText>
              </View>
            )}
            {!profileReady ? null : profile ? (
              editingProfile ? (
                <View style={styles.editForm}>
                  <ThemedText style={styles.fieldLabel}>FULL NAME</ThemedText>
                  <View style={styles.inputShell}>
                    <Ionicons name="person-outline" size={18} color="#9B777B" />
                    <TextInput
                      accessibilityLabel="Full name"
                      placeholder="Full name"
                      placeholderTextColor="#938987"
                      style={styles.input}
                      value={fullName}
                      onChangeText={setFullName}
                      editable={!savingProfile}
                    />
                  </View>
                  <ThemedText style={styles.fieldLabel}>CONTACT NUMBER</ThemedText>
                  <View style={styles.inputShell}>
                    <Ionicons name="call-outline" size={18} color="#9B777B" />
                    <TextInput
                      accessibilityLabel="Contact number"
                      autoComplete="tel"
                      keyboardType="phone-pad"
                      placeholder="Contact number"
                      placeholderTextColor="#938987"
                      style={styles.input}
                      value={contactNumber}
                      onChangeText={setContactNumber}
                      editable={!savingProfile}
                    />
                  </View>
                  <View style={styles.editActions}>
                    <TouchableOpacity
                      accessibilityRole="button"
                      disabled={savingProfile}
                      onPress={() => {
                        setFullName(profile.fullName);
                        setContactNumber(profile.contactNumber);
                        setEditingProfile(false);
                        setProfileActionError("");
                      }}
                      style={styles.cancelButton}
                    >
                      <ThemedText style={styles.cancelText}>Cancel</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      accessibilityRole="button"
                      disabled={savingProfile}
                      onPress={handleProfileSave}
                      style={[styles.primaryButton, savingProfile && styles.disabled]}
                    >
                      {savingProfile ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <>
                          <ThemedText style={styles.primaryText}>Save changes</ThemedText>
                          <Ionicons name="checkmark" size={17} color="#FFFFFF" />
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.profileSummary}>
                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Ionicons name="mail-outline" size={17} color="#A86472" />
                    </View>
                    <View style={styles.infoCopy}>
                      <ThemedText style={styles.infoLabel}>EMAIL ADDRESS</ThemedText>
                      <ThemedText style={styles.infoValue} numberOfLines={1}>{profile.email}</ThemedText>
                    </View>
                  </View>
                  <View style={styles.infoRow}>
                    <View style={styles.infoIcon}>
                      <Ionicons name="call-outline" size={17} color="#A86472" />
                    </View>
                    <View style={styles.infoCopy}>
                      <ThemedText style={styles.infoLabel}>CONTACT NUMBER</ThemedText>
                      <ThemedText style={styles.infoValue}>{profile.contactNumber}</ThemedText>
                    </View>
                  </View>
                  <TouchableOpacity
                    accessibilityRole="button"
                    onPress={() => {
                      setFullName(profile.fullName);
                      setContactNumber(profile.contactNumber);
                      setEditingProfile(true);
                      setProfileActionError("");
                      setProfileMessage("");
                    }}
                    style={styles.editButton}
                  >
                    <Ionicons name="create-outline" size={17} color="#A86472" />
                    <ThemedText style={styles.editButtonText}>Edit profile</ThemedText>
                    <Ionicons name="chevron-forward" size={15} color="#A86472" />
                  </TouchableOpacity>
                </View>
              )
            ) : (
              <View style={styles.profileWarning}>
                <Ionicons name="information-circle-outline" size={19} color="#9A744C" />
                <ThemedText style={styles.profileWarningText}>
                  Your account profile is not available yet.
                </ThemedText>
              </View>
            )}
            {profileError ? <ThemedText style={styles.error}>{profileError}</ThemedText> : null}
            {profileActionError ? <ThemedText style={styles.error}>{profileActionError}</ThemedText> : null}
            {profileMessage ? (
              <View style={styles.successMessage}>
                <Ionicons name="checkmark-circle-outline" size={17} color="#438261" />
                <ThemedText style={styles.success}>{profileMessage}</ThemedText>
              </View>
            ) : null}
          </View>
        ) : null}

        {!user ? (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(auth)")}
            style={styles.signInButton}
          >
            <ThemedText style={styles.signInText}>Sign in or create an account</ThemedText>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.sectionHeader}>
        <View>
          <ThemedText style={styles.sectionEyebrow}>YOUR GLOWDROP VISITS</ThemedText>
          <ThemedText type="subtitle" style={styles.sectionTitle}>Booking history</ThemedText>
        </View>
        {user ? (
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/professionals")}
            style={styles.bookButton}
          >
            <Ionicons name="add" size={16} color="#A86472" />
            <ThemedText style={styles.bookButtonText}>Book</ThemedText>
          </TouchableOpacity>
        ) : null}
      </View>

      {!firebaseConfigured ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="cloud-offline-outline" size={22} color="#A86472" />
          </View>
          <ThemedText style={styles.emptyTitle}>Connect your Glowdrop</ThemedText>
          <ThemedText style={styles.body}>
            Add the required EXPO_PUBLIC_FIREBASE_* values to the EAS preview environment or your local .env file to enable sign-in and booking history.
          </ThemedText>
        </View>
      ) : !user ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="calendar-outline" size={22} color="#A86472" />
          </View>
          <ThemedText style={styles.emptyTitle}>Your visits, all in one place</ThemedText>
          <ThemedText style={styles.body}>Sign in to see upcoming and past appointments.</ThemedText>
        </View>
      ) : loadingBookings ? (
        <View style={styles.loadingCard}>
          <ActivityIndicator color="#C77D8C" />
          <ThemedText style={styles.loadingText}>Loading your booking history...</ThemedText>
        </View>
      ) : bookings.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Ionicons name="calendar-outline" size={22} color="#A86472" />
          </View>
          <ThemedText style={styles.emptyTitle}>A little self-care awaits</ThemedText>
          <ThemedText style={styles.body}>
            No appointments yet. Choose a service to make your first booking.
          </ThemedText>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/professionals")}
            style={styles.primaryButton}
          >
            <ThemedText style={styles.primaryText}>Explore artists</ThemedText>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : (
        bookings.map((booking) => (
          <View key={booking.id} style={styles.bookingCard}>
            <View style={styles.bookingHeader}>
              <View style={styles.bookingIcon}>
                <Ionicons name="sparkles-outline" size={18} color="#A86472" />
              </View>
              <View style={styles.bookingHeadingCopy}>
                <ThemedText type="subtitle" style={styles.bookingName} numberOfLines={1}>
                  {booking.serviceName}
                </ThemedText>
                <ThemedText style={styles.bookingArtist}>with {booking.artistName}</ThemedText>
              </View>
              <View style={styles.statusBadge}>
                <ThemedText style={styles.statusText}>Confirmed</ThemedText>
              </View>
            </View>
            <View style={styles.bookingDivider} />
            <View style={styles.bookingDetails}>
              <View style={styles.bookingMeta}>
                <Ionicons name="calendar-outline" size={15} color="#9B777B" />
                <ThemedText style={styles.bookingMetaText}>{booking.appointmentDate}</ThemedText>
              </View>
              <View style={styles.bookingMeta}>
                <Ionicons name="time-outline" size={15} color="#9B777B" />
                <ThemedText style={styles.bookingMetaText}>{booking.appointmentTime}</ThemedText>
              </View>
            </View>
            <View style={styles.bookingFooter}>
              <ThemedText style={styles.bookingDuration}>{booking.serviceDuration}</ThemedText>
              <ThemedText style={styles.bookingPrice}>{booking.servicePrice}</ThemedText>
            </View>
          </View>
        ))
      )}

      {user ? (
        <>
          {error && !loadingBookings ? (
            <View style={styles.errorCard}>
              <Ionicons name="alert-circle-outline" size={19} color="#A44755" />
              <ThemedText style={styles.error}>{error}</ThemedText>
            </View>
          ) : null}
          <TouchableOpacity
            accessibilityRole="button"
            disabled={signingOut}
            onPress={handleSignOut}
            style={[styles.signOut, signingOut && styles.disabled]}
          >
            {signingOut ? (
              <ActivityIndicator color="#A86472" />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={18} color="#A86472" />
                <ThemedText style={styles.signOutText}>Sign out</ThemedText>
              </>
            )}
          </TouchableOpacity>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { paddingBottom: 38 },
  header: { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 20 },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 22 },
  brandMark: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#C77D8C",
  },
  brandName: { color: "#292526", fontSize: 12, letterSpacing: 2, fontFamily: "OutfitSemiBold" },
  headerEyebrow: { color: "#A86472", fontSize: 10, letterSpacing: 1.7, marginBottom: 5, fontFamily: "OutfitSemiBold" },
  title: { color: "#292526", fontSize: 29, lineHeight: 36, fontFamily: "OutfitBold" },
  subtitle: { color: "#746B68", fontSize: 14, marginTop: 4, fontFamily: "OutfitRegular" },
  profileCard: {
    marginHorizontal: 20,
    padding: 17,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: "#F0E8E2",
    backgroundColor: "#FFFFFF",
    shadowColor: "#49383A",
    shadowOpacity: 0.06,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  profileTop: { flexDirection: "row", alignItems: "center" },
  avatarFrame: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 23,
    borderWidth: 2,
    borderColor: "#F4E4E6",
    backgroundColor: "#F8EDEF",
  },
  avatar: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center", backgroundColor: "#E8A6B2" },
  avatarImage: { width: "100%", height: "100%", resizeMode: "cover" },
  avatarText: { color: "#FFFFFF", fontSize: 25, fontFamily: "OutfitSemiBold" },
  profileInfo: { flex: 1, marginLeft: 13, marginRight: 7 },
  name: { color: "#292526", fontSize: 17, fontFamily: "OutfitSemiBold" },
  email: { color: "#827876", fontSize: 12, lineHeight: 17, marginTop: 4, fontFamily: "OutfitRegular" },
  memberBadge: { width: 29, height: 29, alignItems: "center", justifyContent: "center", borderRadius: 15, backgroundColor: "#F8EDEF" },
  profileActions: { marginTop: 18 },
  profileSummary: { paddingTop: 15, marginTop: 15, borderTopWidth: 1, borderTopColor: "#F1EAE5" },
  infoRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  infoIcon: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#FAF4F2" },
  infoCopy: { flex: 1, marginLeft: 10 },
  infoLabel: { color: "#A19793", fontSize: 8, letterSpacing: 1.1, fontFamily: "OutfitSemiBold" },
  infoValue: { color: "#4F4646", fontSize: 12, marginTop: 3, fontFamily: "OutfitMedium" },
  editButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    backgroundColor: "#FAF8F6",
  },
  editButtonText: { color: "#A86472", fontSize: 12, fontFamily: "OutfitSemiBold" },
  editForm: { marginTop: 2 },
  fieldLabel: { color: "#625957", fontSize: 9, letterSpacing: 1.1, marginTop: 11, marginBottom: 6, fontFamily: "OutfitSemiBold" },
  inputShell: {
    minHeight: 49,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E8DCCB",
    borderRadius: 13,
    backgroundColor: "#FAF8F6",
  },
  input: { flex: 1, minHeight: 47, color: "#292526", fontSize: 13, fontFamily: "OutfitRegular" },
  editActions: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8, marginTop: 13 },
  cancelButton: { paddingHorizontal: 14, paddingVertical: 12 },
  cancelText: { color: "#746B68", fontSize: 12, fontFamily: "OutfitMedium" },
  primaryButton: {
    minHeight: 45,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 15,
    borderRadius: 13,
    backgroundColor: "#C77D8C",
  },
  primaryText: { color: "#FFFFFF", fontSize: 12, fontFamily: "OutfitSemiBold" },
  disabled: { opacity: 0.65 },
  profileLoading: { flexDirection: "row", alignItems: "center", gap: 9, paddingVertical: 8 },
  loadingText: { color: "#827876", fontSize: 11, fontFamily: "OutfitRegular" },
  profileWarning: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: "#F8F2E9",
  },
  profileWarningText: { flex: 1, color: "#806B55", fontSize: 11, lineHeight: 17 },
  error: { flex: 1, color: "#963F4D", fontSize: 12, lineHeight: 18, marginVertical: 8 },
  successMessage: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 8 },
  success: { color: "#438261", fontSize: 11, lineHeight: 17 },
  signInButton: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    borderRadius: 14,
    backgroundColor: "#C77D8C",
  },
  signInText: { color: "#FFFFFF", fontSize: 12, fontFamily: "OutfitSemiBold" },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 29,
    marginBottom: 13,
  },
  sectionEyebrow: { color: "#A86472", fontSize: 9, letterSpacing: 1.4, marginBottom: 3, fontFamily: "OutfitSemiBold" },
  sectionTitle: { color: "#292526", fontSize: 19, fontFamily: "OutfitSemiBold" },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#F8EDEF",
  },
  bookButtonText: { color: "#A86472", fontSize: 11, fontFamily: "OutfitSemiBold" },
  emptyCard: {
    alignItems: "center",
    marginHorizontal: 20,
    paddingHorizontal: 23,
    paddingVertical: 24,
    borderRadius: 19,
    backgroundColor: "#F5EEEA",
  },
  emptyIcon: { width: 46, height: 46, alignItems: "center", justifyContent: "center", marginBottom: 10, borderRadius: 16, backgroundColor: "#F8E4E8" },
  emptyTitle: { color: "#332D2E", fontSize: 15, textAlign: "center", marginBottom: 5, fontFamily: "OutfitSemiBold" },
  body: { color: "#786D69", fontSize: 12, lineHeight: 18, textAlign: "center", fontFamily: "OutfitRegular" },
  loading: { flex: 1 },
  loadingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginHorizontal: 20,
    padding: 22,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
  },
  errorCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginHorizontal: 20,
    padding: 12,
    borderRadius: 13,
    backgroundColor: "#FBEDEF",
  },
  bookingCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 15,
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
  bookingHeader: { flexDirection: "row", alignItems: "center" },
  bookingIcon: { width: 39, height: 39, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#F8EDEF" },
  bookingHeadingCopy: { flex: 1, marginLeft: 10, marginRight: 6 },
  bookingName: { color: "#332D2E", fontSize: 14, fontFamily: "OutfitSemiBold" },
  bookingArtist: { color: "#827876", fontSize: 11, marginTop: 3, fontFamily: "OutfitRegular" },
  statusBadge: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 11, backgroundColor: "#EAF3EC" },
  statusText: { color: "#438261", fontSize: 9, fontFamily: "OutfitSemiBold" },
  bookingDivider: { height: 1, marginVertical: 13, backgroundColor: "#F1EAE5" },
  bookingDetails: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  bookingMeta: { flexDirection: "row", alignItems: "center", gap: 5 },
  bookingMetaText: { color: "#675D5C", fontSize: 11, fontFamily: "OutfitMedium" },
  bookingFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 },
  bookingDuration: { color: "#938987", fontSize: 10, fontFamily: "OutfitRegular" },
  bookingPrice: { color: "#A86472", fontSize: 13, fontFamily: "OutfitSemiBold" },
  signOut: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 15,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#EED9DD",
    backgroundColor: "#F8EDEF",
  },
  signOutText: { color: "#A86472", fontSize: 12, fontFamily: "OutfitSemiBold" },
});
