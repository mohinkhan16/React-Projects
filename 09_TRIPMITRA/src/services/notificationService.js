import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  doc,
  where,
} from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";
import { getTimestampMillis } from "../utils/format";
import { postApi } from "./apiClient";

const COLLECTION = "notifications";

export const createNotificationRecord = async ({
  userId,
  email,
  type,
  title,
  message,
  bookingId = null,
}) => {
  if (!userId) return null;
  try {
    const payload = {
      userId,
      email: email || "",
      type: type || "info",
      title,
      message,
      bookingId,
      read: false,
      emailStatus: "pending_backend",
      createdAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(firebaseDB, COLLECTION), payload);

    // Attempt trusted backend email dispatch if configured
    const result = await postApi("/api/notifications/send", {
      notificationId: docRef.id,
      to: email,
      type,
      subject: title,
      message,
      bookingId,
    });

    if (result.ok) {
      await updateDoc(doc(firebaseDB, COLLECTION, docRef.id), {
        emailStatus: "sent",
      });
    } else if (!result.configured) {
      // Keep status truthful: email requires backend setup
      await updateDoc(doc(firebaseDB, COLLECTION, docRef.id), {
        emailStatus: "not_configured",
      });
    } else {
      await updateDoc(doc(firebaseDB, COLLECTION, docRef.id), {
        emailStatus: "failed",
      });
    }

    return docRef.id;
  } catch {
    return null;
  }
};

export const getUserNotifications = async (userId) => {
  if (!userId) return [];
  const q = query(collection(firebaseDB, COLLECTION), where("userId", "==", userId));
  const snap = await getDocs(q);
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
};

export const markNotificationRead = async (notificationId) => {
  await updateDoc(doc(firebaseDB, COLLECTION, notificationId), { read: true });
};
