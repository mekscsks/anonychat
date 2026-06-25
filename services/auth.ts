import { signInAnonymously, onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { auth, db } from "@/firebase/config";
import { generateAlias } from "@/lib/alias";

/**
 * Sign in anonymously. Idempotent — if already signed in, returns current user.
 */
export async function signInAnon(): Promise<User> {
  if (auth.currentUser) return auth.currentUser;
  const { user } = await signInAnonymously(auth);
  return user;
}

/**
 * Bootstrap a user document in Firestore if it doesn't exist yet.
 * Safe to call multiple times.
 */
export async function bootstrapUser(uid: string): Promise<void> {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      uid,
      alias: generateAlias(),
      status: "idle",
      createdAt: serverTimestamp(),
      lastSeen: serverTimestamp(),
      isBanned: false,
      activeChatId: null,
    });
  } else {
    // Update lastSeen on reconnect
    await updateDoc(ref, { lastSeen: serverTimestamp(), status: "idle" });
  }
}

/**
 * Subscribe to Firebase auth state changes.
 */
export function onAuth(cb: (user: User | null) => void) {
  return onAuthStateChanged(auth, cb);
}

/**
 * Get the current user synchronously (may be null before auth resolves).
 */
export function currentUser(): User | null {
  return auth.currentUser;
}
