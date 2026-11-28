export function getFirebaseErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : "";

  switch (code) {
    case "auth/email-already-in-use":
      return "An account already exists for this email. Sign in instead.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a stronger password with at least 8 characters, including uppercase, lowercase, and a number.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password is incorrect.";
    case "permission-denied":
    case "firestore/permission-denied":
      return "Firebase denied access to your profile. Check the Firestore security rules.";
    case "unavailable":
    case "firestore/unavailable":
      return "Firebase is temporarily unavailable. Check your connection and try again.";
    default:
      return error instanceof Error ? error.message : "Something went wrong. Please try again.";
  }
}
