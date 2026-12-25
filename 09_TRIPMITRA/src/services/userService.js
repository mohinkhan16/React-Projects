import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  getDocs,
} from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";

// Public profile mirror (NO private email, phone, or role fields!)
const syncPublicProfileDoc = async (uid, data) => {
  if (!uid) return;
  const pubRef = doc(firebaseDB, "userProfiles", uid);
  await setDoc(
    pubRef,
    {
      uid,
      displayName: String(data.displayName || "").trim() || "Traveller",
      photoURL: data.photoURL || "",
      city: String(data.city || "").trim(),
      bio: String(data.bio || "").trim(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
};

export const getPublicProfile = async (uid) => {
  if (!uid) return null;
  const snap = await getDoc(doc(firebaseDB, "userProfiles", uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getUserProfile = async (uid) => {
  if (!uid) return null;
  const ref = doc(firebaseDB, "users", uid);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

// Creates/syncs a user profile without allowing privilege escalation (never overwrites role)
export const syncUserProfile = async (firebaseUser, extra = {}) => {
  if (!firebaseUser?.uid) return null;
  const ref = doc(firebaseDB, "users", firebaseUser.uid);
  const existing = await getDoc(ref);

  if (!existing.exists()) {
    const newProfile = {
      uid: firebaseUser.uid,
      displayName: extra.displayName || firebaseUser.displayName || "",
      email: firebaseUser.email || "",
      phone: extra.phone || "",
      city: extra.city || "",
      bio: extra.bio || "",
      photoURL: firebaseUser.photoURL || "",
      role: "user", // Only backend / Firebase Console may promote to "admin"
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    await syncPublicProfileDoc(firebaseUser.uid, newProfile).catch(() => {});
    return { id: firebaseUser.uid, ...newProfile };
  }

  const existingData = existing.data();
  // Ensure public profile mirror exists for community pages
  await syncPublicProfileDoc(firebaseUser.uid, {
    displayName: existingData.displayName || firebaseUser.displayName || "",
    photoURL: existingData.photoURL || firebaseUser.photoURL || "",
    city: existingData.city || "",
    bio: existingData.bio || "",
  }).catch(() => {});

  return { id: existing.id, ...existingData };
};

export const updateUserProfile = async (uid, updates, photoURL = "") => {
  if (!uid) throw new Error("User ID is required.");
  const ref = doc(firebaseDB, "users", uid);
  const allowed = {
    displayName: String(updates.displayName || "").trim(),
    phone: String(updates.phone || "").trim(),
    city: String(updates.city || "").trim(),
    bio: String(updates.bio || "").trim(),
    updatedAt: serverTimestamp(),
  };
  await updateDoc(ref, allowed);
  await syncPublicProfileDoc(uid, { ...allowed, photoURL }).catch(() => {});
  return allowed;
};

// Admin-only read (enforced by Firestore rules)
export const getAllUsers = async () => {
  const snap = await getDocs(collection(firebaseDB, "users"));
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
};

// Checks trusted Firebase ID token custom claim (preferred) and falls back to Firestore role field
export const resolveIsAdmin = async (firebaseUser, profile) => {
  if (!firebaseUser) return false;
  try {
    const tokenResult = await firebaseUser.getIdTokenResult();
    if (tokenResult?.claims?.admin === true || tokenResult?.claims?.role === "admin") {
      return true;
    }
  } catch {
    // Fall through to profile check
  }
  return profile?.role === "admin";
};
