import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { firestore } from "@/firebaseconfig";

export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  contactNumber: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

function requireFirestore() {
  if (!firestore) {
    throw new Error(
      "Firebase is not configured. Add the EXPO_PUBLIC_FIREBASE_* values before managing your profile."
    );
  }
  return firestore;
}

function parseUserProfile(
  uid: string,
  data: Record<string, unknown>
): UserProfile {
  if (
    data.uid !== uid ||
    typeof data.fullName !== "string" ||
    typeof data.email !== "string" ||
    typeof data.contactNumber !== "string" ||
    !(data.createdAt instanceof Timestamp) ||
    !(data.updatedAt instanceof Timestamp)
  ) {
    throw new Error("Your saved profile is incomplete or invalid.");
  }

  return {
    uid,
    fullName: data.fullName,
    email: data.email,
    contactNumber: data.contactNumber,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const database = requireFirestore();
  const snapshot = await getDoc(doc(database, "users", uid));
  if (!snapshot.exists()) return null;
  return parseUserProfile(uid, snapshot.data());
}

export async function createUserProfile(input: {
  uid: string;
  fullName: string;
  email: string;
  contactNumber: string;
}): Promise<UserProfile> {
  const database = requireFirestore();
  const profileRef = doc(database, "users", input.uid);
  await setDoc(profileRef, {
    uid: input.uid,
    fullName: input.fullName,
    email: input.email,
    contactNumber: input.contactNumber,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const savedProfile = await getUserProfile(input.uid);
  if (
    !savedProfile ||
    savedProfile.fullName !== input.fullName ||
    savedProfile.email !== input.email ||
    savedProfile.contactNumber !== input.contactNumber
  ) {
    throw new Error("Firebase did not confirm that your complete profile was saved.");
  }
  return savedProfile;
}

export async function updateUserProfile(
  uid: string,
  updates: Pick<UserProfile, "fullName" | "contactNumber">
): Promise<UserProfile> {
  const database = requireFirestore();
  await updateDoc(doc(database, "users", uid), {
    fullName: updates.fullName,
    contactNumber: updates.contactNumber,
    updatedAt: serverTimestamp(),
  });

  const savedProfile = await getUserProfile(uid);
  if (
    !savedProfile ||
    savedProfile.fullName !== updates.fullName ||
    savedProfile.contactNumber !== updates.contactNumber
  ) {
    throw new Error("Firebase did not confirm that your profile changes were saved.");
  }
  return savedProfile;
}
