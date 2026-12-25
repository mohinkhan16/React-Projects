import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";
import { getTimestampMillis, normalizeStatus } from "../utils/format";

const COLLECTION = "reviews";

// Deterministic ID prevents duplicate reviews per completed booking
const getReviewDocId = (userId, bookingId) => `${userId}_${bookingId}`;

export const getTripReviews = async (tripId) => {
  const q = query(
    collection(firebaseDB, COLLECTION),
    where("tripId", "==", Number(tripId))
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
};

export const getAllReviews = async () => {
  const snap = await getDocs(collection(firebaseDB, COLLECTION));
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
};

export const getUserReviews = async (userId) => {
  if (!userId) return [];
  const q = query(collection(firebaseDB, COLLECTION), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
};

export const getEligibleBookingsForReview = async (userId, tripId) => {
  if (!userId) return [];
  const [bookingsSnap, reviewsSnap] = await Promise.all([
    getDocs(
      query(
        collection(firebaseDB, "bookings"),
        where("userId", "==", userId),
        where("tripId", "==", Number(tripId))
      )
    ),
    getDocs(
      query(
        collection(firebaseDB, COLLECTION),
        where("userId", "==", userId),
        where("tripId", "==", Number(tripId))
      )
    ),
  ]);

  const reviewedBookingIds = new Set(
    reviewsSnap.docs.map((d) => d.data().bookingId)
  );

  return bookingsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter(
      (b) =>
        normalizeStatus(b.status) === "Completed" &&
        !reviewedBookingIds.has(b.id)
    );
};

export const submitReview = async ({ user, bookingId, tripId, tripName, rating, comment }) => {
  if (!user?.uid || !bookingId) throw new Error("Eligible completed booking required.");
  const numericRating = Number(rating);
  const trimmed = String(comment || "").trim();

  if (numericRating < 1 || numericRating > 5) {
    throw new Error("Please select a star rating between 1 and 5.");
  }
  if (trimmed.length < 10) {
    throw new Error("Please write at least 10 characters in your review.");
  }

  const docId = getReviewDocId(user.uid, bookingId);
  const payload = {
    userId: user.uid,
    userName: user.displayName || user.email?.split("@")[0] || "Traveller",
    userPhoto: user.photoURL || "",
    bookingId,
    tripId: Number(tripId),
    tripName: tripName || "",
    rating: numericRating,
    comment: trimmed,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(doc(firebaseDB, COLLECTION, docId), payload);
  return { id: docId, ...payload };
};

export const updateReview = async (reviewId, { rating, comment }) => {
  const numericRating = Number(rating);
  const trimmed = String(comment || "").trim();

  if (numericRating < 1 || numericRating > 5) {
    throw new Error("Please select a star rating between 1 and 5.");
  }
  if (trimmed.length < 10) {
    throw new Error("Please write at least 10 characters in your review.");
  }

  const payload = {
    rating: numericRating,
    comment: trimmed,
    updatedAt: serverTimestamp(),
  };
  await updateDoc(doc(firebaseDB, COLLECTION, reviewId), payload);
  return payload;
};

export const deleteReview = async (reviewId) => {
  await deleteDoc(doc(firebaseDB, COLLECTION, reviewId));
};

export const calculateRatingStats = (reviews = []) => {
  if (!reviews.length) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  };
};
