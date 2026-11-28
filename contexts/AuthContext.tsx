import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/firebaseAuth";
import { firebaseConfigured } from "@/firebaseconfig";
import { getUserProfile, type UserProfile } from "@/services/userProfiles";
import { getFirebaseErrorMessage } from "@/services/firebaseErrors";

type AuthContextValue = {
  user: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  profileReady: boolean;
  profileError: string;
  refreshProfile: (uid?: string) => Promise<UserProfile | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!firebaseConfigured);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileReady, setProfileReady] = useState(!firebaseConfigured);
  const [profileError, setProfileError] = useState("");
  const profileLoadId = useRef(0);

  const refreshProfile = useCallback(async (profileUid?: string) => {
    const uid = profileUid ?? user?.uid;
    if (!uid) {
      setProfile(null);
      setProfileReady(true);
      return null;
    }

    const requestId = ++profileLoadId.current;
    setProfileReady(false);
    setProfileError("");
    try {
      const nextProfile = await getUserProfile(uid);
      if (requestId === profileLoadId.current) setProfile(nextProfile);
      return nextProfile;
    } catch (error) {
      const message = getFirebaseErrorMessage(error);
      if (requestId === profileLoadId.current) {
        setProfile(null);
        setProfileError(message);
      }
      throw error;
    } finally {
      if (requestId === profileLoadId.current) setProfileReady(true);
    }
  }, [user]);

  useEffect(() => {
    if (!auth) return;
    const activeAuth = auth;
    return onAuthStateChanged(
      activeAuth,
      (nextUser) => {
        const requestId = ++profileLoadId.current;
        setUser(nextUser);
        setAuthReady(true);
        setProfileError("");
        if (!nextUser) {
          setProfile(null);
          setProfileReady(true);
          return;
        }

        setProfile(null);
        setProfileReady(false);
        void getUserProfile(nextUser.uid)
          .then((nextProfile) => {
            if (
              requestId === profileLoadId.current &&
              activeAuth.currentUser?.uid === nextUser.uid
            ) {
              setProfile(nextProfile);
            }
          })
          .catch((error: unknown) => {
            console.error("Could not load the signed-in user's profile.", error);
            if (
              requestId === profileLoadId.current &&
              activeAuth.currentUser?.uid === nextUser.uid
            ) {
              setProfileError(
                getFirebaseErrorMessage(error)
              );
            }
          })
          .finally(() => {
            if (
              requestId === profileLoadId.current &&
              activeAuth.currentUser?.uid === nextUser.uid
            ) {
              setProfileReady(true);
            }
          });
      },
      (error) => {
        profileLoadId.current += 1;
        console.error("Could not restore the Firebase sign-in session.", error);
        setAuthReady(true);
        setProfileReady(true);
      }
    );
  }, []);

  const value = useMemo(
    () => ({ user, authReady, profile, profileReady, profileError, refreshProfile }),
    [authReady, profile, profileError, profileReady, refreshProfile, user]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
