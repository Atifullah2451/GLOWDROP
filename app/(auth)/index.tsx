import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { router } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import { auth } from "@/firebaseAuth";
import { firebaseConfigured } from "@/firebaseconfig";
import { useAuth } from "@/contexts/AuthContext";
import { createUserProfile } from "@/services/userProfiles";
import { validateSignupFields } from "@/services/authValidation";
import { getFirebaseErrorMessage } from "@/services/firebaseErrors";

export default function AuthHomeScreen() {
  const { user, authReady, refreshProfile } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [authAttempted, setAuthAttempted] = useState(false);
  const submitting = useRef(false);

  useEffect(() => {
    if (authReady && user) router.replace("/(tabs)/home");
  }, [authReady]);

  const submit = async () => {
    if (submitting.current) return;
    setError("");

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = fullName.trim();
    const normalizedContact = contactNumber.trim();
    if (isSignUp) {
      const validationError = validateSignupFields({
        fullName,
        email: normalizedEmail,
        contactNumber,
        password,
        confirmPassword,
      });
      if (validationError) {
        setError(validationError);
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    } else if (!password) {
      setError("Enter your password.");
      return;
    }
    if (!auth) {
      setError(
        "Firebase is not configured for this build. Add the required EXPO_PUBLIC_FIREBASE_* values to the EAS preview environment or your local .env file."
      );
      return;
    }

    setAuthAttempted(true);
    submitting.current = true;
    setBusy(true);
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );
        let displayNameError: unknown;
        try {
          await updateProfile(credential.user, { displayName: normalizedName });
        } catch (syncError) {
          displayNameError = syncError;
        }
        try {
          await createUserProfile({
            uid: credential.user.uid,
            fullName: normalizedName,
            email: normalizedEmail,
            contactNumber: normalizedContact,
          });
          await refreshProfile(credential.user.uid);
        } catch (profileError) {
          throw new Error(
            `Your account was created, but the profile could not be saved: ${getFirebaseErrorMessage(profileError)}`
          );
        }
        if (displayNameError) {
          throw new Error(
            `Your account and profile were created, but the sign-in display name could not be updated: ${getFirebaseErrorMessage(displayNameError)}`
          );
        }
      } else {
        const credential = await signInWithEmailAndPassword(
          auth,
          normalizedEmail,
          password
        );
        await refreshProfile(credential.user.uid);
      }
      router.replace("/(tabs)/home");
    } catch (submitError) {
      setError(getFirebaseErrorMessage(submitError));
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  if (authReady && user && !authAttempted) {
    return <ActivityIndicator style={styles.loading} color="#48201A" />;
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={require("@/assets/images/auth-banner.jpg")}
          style={styles.hero}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroShade} />
          <View style={styles.heroBrand}>
            <View style={styles.logoFrame}>
              <Image source={require("@/assets/images/icon.png")} style={styles.logo} />
            </View>
            <ThemedText style={styles.brandName}>GLOWDROP</ThemedText>
          </View>
          <View style={styles.heroCopy}>
            <ThemedText style={styles.heroEyebrow}>BEAUTY · CARE · CONFIDENCE</ThemedText>
            <ThemedText style={styles.heroTitle}>A little time for you.</ThemedText>
            <ThemedText style={styles.heroSubtitle}>
              Discover your feel-good beauty ritual.
            </ThemedText>
          </View>
        </ImageBackground>

        <View style={styles.card}>
          <ThemedText style={styles.cardEyebrow}>
            {isSignUp ? "YOUR GLOWDROP JOURNEY" : "YOUR BEAUTY, YOUR WAY"}
          </ThemedText>
          <ThemedText type="title" style={styles.title}>
            {isSignUp ? "Create your account" : "Welcome back"}
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            {isSignUp
              ? "Book the moments that make you feel your best."
              : "Sign in to pick up where your glow began."}
          </ThemedText>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: !isSignUp }}
              disabled={busy}
              onPress={() => {
                setIsSignUp(false);
                setError("");
              }}
              style={[styles.modeButton, !isSignUp && styles.modeButtonSelected]}
            >
              <ThemedText style={[styles.modeText, !isSignUp && styles.modeTextSelected]}>
                Sign in
              </ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ selected: isSignUp }}
              disabled={busy}
              onPress={() => {
                setIsSignUp(true);
                setError("");
              }}
              style={[styles.modeButton, isSignUp && styles.modeButtonSelected]}
            >
              <ThemedText style={[styles.modeText, isSignUp && styles.modeTextSelected]}>
                Create account
              </ThemedText>
            </TouchableOpacity>
          </View>

          {isSignUp ? (
            <>
              <View style={styles.fieldGroup}>
                <ThemedText style={styles.fieldLabel}>FULL NAME</ThemedText>
                <View style={styles.inputShell}>
                  <Ionicons name="person-outline" size={19} color="#9B777B" />
                  <TextInput
                    accessibilityLabel="Full name"
                    autoComplete="name"
                    placeholder="Your full name"
                    placeholderTextColor="#9B9290"
                    style={styles.fieldInput}
                    value={fullName}
                    onChangeText={setFullName}
                    editable={!busy}
                  />
                </View>
              </View>
              <View style={styles.fieldGroup}>
                <ThemedText style={styles.fieldLabel}>CONTACT NUMBER</ThemedText>
                <View style={styles.inputShell}>
                  <Ionicons name="call-outline" size={19} color="#9B777B" />
                  <TextInput
                    accessibilityLabel="Contact number"
                    autoComplete="tel"
                    keyboardType="phone-pad"
                    placeholder="Your phone number"
                    placeholderTextColor="#9B9290"
                    style={styles.fieldInput}
                    value={contactNumber}
                    onChangeText={setContactNumber}
                    editable={!busy}
                  />
                </View>
              </View>
            </>
          ) : null}
          <View style={styles.fieldGroup}>
            <ThemedText style={styles.fieldLabel}>EMAIL ADDRESS</ThemedText>
            <View style={styles.inputShell}>
              <Ionicons name="mail-outline" size={19} color="#9B777B" />
              <TextInput
                accessibilityLabel="Email address"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                placeholder="you@example.com"
                placeholderTextColor="#9B9290"
                style={styles.fieldInput}
                value={email}
                onChangeText={setEmail}
                editable={!busy}
              />
            </View>
          </View>
          <View style={styles.fieldGroup}>
            <ThemedText style={styles.fieldLabel}>PASSWORD</ThemedText>
            <View style={styles.inputShell}>
              <Ionicons name="lock-closed-outline" size={19} color="#9B777B" />
              <TextInput
                accessibilityLabel="Password"
                autoCapitalize="none"
                autoComplete={isSignUp ? "new-password" : "password"}
                placeholder={isSignUp ? "At least 8 characters" : "Your password"}
                placeholderTextColor="#9B9290"
                secureTextEntry={!showPassword}
                style={styles.fieldInput}
                value={password}
                onChangeText={setPassword}
                editable={!busy}
              />
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                onPress={() => setShowPassword((visible) => !visible)}
                style={styles.showPassword}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#9B777B"
                />
              </TouchableOpacity>
            </View>
          </View>
          {isSignUp ? (
            <View style={styles.fieldGroup}>
              <ThemedText style={styles.fieldLabel}>CONFIRM PASSWORD</ThemedText>
              <View style={styles.inputShell}>
                <Ionicons name="shield-checkmark-outline" size={19} color="#9B777B" />
                <TextInput
                  accessibilityLabel="Confirm password"
                  autoCapitalize="none"
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  placeholderTextColor="#9B9290"
                  secureTextEntry={!showPassword}
                  style={styles.fieldInput}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!busy}
                />
              </View>
            </View>
          ) : null}

          {error ? (
            <View style={styles.messageBox}>
              <Ionicons name="alert-circle-outline" size={20} color="#A44755" />
              <ThemedText accessibilityRole="alert" style={styles.error}>{error}</ThemedText>
            </View>
          ) : null}
          {!firebaseConfigured ? (
            <View style={styles.configNotice}>
              <Ionicons name="information-circle-outline" size={19} color="#806B55" />
              <ThemedText style={styles.configText}>
                Browsing is available. Sign-in and booking need the Firebase values in .env.example.
              </ThemedText>
            </View>
          ) : null}

          <TouchableOpacity
            accessibilityRole="button"
            disabled={busy}
            onPress={submit}
            style={[styles.primaryButton, busy && styles.disabled]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <ThemedText style={styles.primaryText}>
                  {isSignUp ? "Create my account" : "Sign in"}
                </ThemedText>
                <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.guestRow}>
            <View style={styles.divider} />
            <ThemedText style={styles.orText}>OR</ThemedText>
            <View style={styles.divider} />
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            disabled={busy}
            onPress={() => router.replace("/(tabs)/home")}
            style={styles.guestButton}
          >
            <ThemedText style={styles.guestText}>Continue as a guest</ThemedText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FAF8F6" },
  content: { flexGrow: 1, paddingBottom: 30 },
  hero: { width: "100%", height: 300, justifyContent: "space-between", padding: 24, paddingTop: 54 },
  heroImage: { resizeMode: "cover" },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(41, 37, 38, 0.28)" },
  heroBrand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logoFrame: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  logo: { width: 34, height: 34, resizeMode: "contain" },
  brandName: { color: "#FFFFFF", fontSize: 13, letterSpacing: 2.8, fontFamily: "OutfitSemiBold" },
  heroCopy: { paddingBottom: 40 },
  heroEyebrow: {
    color: "#F5E7E1",
    fontSize: 10,
    letterSpacing: 2,
    fontFamily: "OutfitSemiBold",
    marginBottom: 9,
  },
  heroTitle: { color: "#FFFFFF", fontSize: 32, lineHeight: 38, fontFamily: "OutfitBold" },
  heroSubtitle: { color: "#FAF3F0", fontSize: 15, marginTop: 7, fontFamily: "OutfitRegular" },
  card: {
    alignSelf: "center",
    width: "92%",
    maxWidth: 480,
    marginTop: -30,
    paddingHorizontal: 24,
    paddingTop: 25,
    paddingBottom: 22,
    borderRadius: 26,
    backgroundColor: "#FFFFFF",
    elevation: 8,
    shadowColor: "#443438",
    shadowOpacity: 0.09,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 7 },
  },
  cardEyebrow: {
    color: "#C77D8C",
    fontSize: 10,
    letterSpacing: 1.8,
    textAlign: "center",
    fontFamily: "OutfitSemiBold",
  },
  title: {
    color: "#292526",
    fontSize: 27,
    lineHeight: 34,
    textAlign: "center",
    marginTop: 5,
    fontFamily: "OutfitBold",
  },
  subtitle: {
    color: "#746B68",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 5,
    marginBottom: 19,
    fontFamily: "OutfitRegular",
  },
  modeSwitch: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 22,
    borderRadius: 15,
    backgroundColor: "#F7F1ED",
  },
  modeButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    borderRadius: 12,
  },
  modeButtonSelected: {
    backgroundColor: "#E8A6B2",
    shadowColor: "#C77D8C",
    shadowOpacity: 0.16,
    shadowRadius: 5,
    elevation: 2,
  },
  modeText: { color: "#766C69", fontSize: 13, fontFamily: "OutfitMedium" },
  modeTextSelected: { color: "#FFFFFF", fontFamily: "OutfitSemiBold" },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: {
    color: "#625957",
    fontSize: 10,
    letterSpacing: 1.1,
    marginBottom: 7,
    fontFamily: "OutfitSemiBold",
  },
  inputShell: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8DCCB",
    borderRadius: 14,
    paddingHorizontal: 14,
    backgroundColor: "#FAF8F6",
  },
  fieldInput: {
    flex: 1,
    minHeight: 50,
    paddingHorizontal: 11,
    color: "#292526",
    fontSize: 15,
    fontFamily: "OutfitRegular",
  },
  showPassword: { padding: 7 },
  messageBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: "#FBEDEF",
  },
  error: { flex: 1, color: "#963F4D", fontSize: 13, lineHeight: 19 },
  configNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 12,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: "#F6F0E7",
  },
  configText: { flex: 1, color: "#695C4E", fontSize: 12, lineHeight: 18 },
  primaryButton: {
    minHeight: 54,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#C77D8C",
    borderRadius: 15,
    marginTop: 8,
    shadowColor: "#C77D8C",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  disabled: { opacity: 0.65 },
  primaryText: { color: "#FFFFFF", fontSize: 15, fontFamily: "OutfitSemiBold" },
  guestRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 19 },
  divider: { flex: 1, height: 1, backgroundColor: "#EEE7E2" },
  orText: { color: "#A19894", fontSize: 10, letterSpacing: 1.5, fontFamily: "OutfitMedium" },
  guestButton: { alignItems: "center", paddingVertical: 12 },
  guestText: { color: "#746B68", fontSize: 13, fontFamily: "OutfitMedium" },
  loading: { flex: 1 },
});
