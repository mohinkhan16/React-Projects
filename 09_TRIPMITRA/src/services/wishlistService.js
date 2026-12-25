import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";

const COLLECTION = "wishlists";

// Deterministic ID guarantees one wishlist document per user+trip (no duplicates)
const getWishlistDocId = (userId, tripId) => `${userId}_${tripId}`;

export const getUserWishlist = async (userId) => {
  if (!userId) return [];
  const q = query(collection(firebaseDB, COLLECTION), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const addToWishlist = async (userId, trip) => {
  if (!userId || !trip) throw new Error("Missing user or trip.");
  const docId = getWishlistDocId(userId, trip.id);
  const payload = {
    userId,
    tripId: Number(trip.id),
    tripName: trip.name,
    destination: trip.destination,
    price: Number(trip.price),
    image: trip.image,
    duration: trip.duration,
    rating: Number(trip.rating || 0),
    difficulty: trip.difficulty || "Easy",
    category: trip.category || "Domestic",
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(firebaseDB, COLLECTION, docId), payload);
  return { id: docId, ...payload };
};

export const removeFromWishlist = async (userId, tripId) => {
  if (!userId) throw new Error("Missing user ID.");
  const docId = getWishlistDocId(userId, tripId);
  await deleteDoc(doc(firebaseDB, COLLECTION, docId));
  return docId;
};
