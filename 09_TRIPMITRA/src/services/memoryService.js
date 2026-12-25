import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
} from "firebase/storage";
import { firebaseDB, firebaseStorage } from "../fireBase/fireBase";
import { getTimestampMillis } from "../utils/format";

const MEMORIES_COL = "travelMemories";
const LIKES_COL = "memoryLikes";
const COMMENTS_COL = "memoryComments";

export const MAX_PHOTOS_PER_MEMORY = 10;
export const MAX_PHOTO_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export const MEMORY_CATEGORIES = [
  "Adventure",
  "Beach",
  "Mountains",
  "Culture",
  "Nature",
  "City",
  "Road Trip",
  "Heritage",
  "Food",
  "Wellness",
];

export const SUGGESTED_MEMORY_TAGS = [
  "Adventure",
  "Family",
  "Friends",
  "Nature",
  "Beach",
  "Mountains",
  "Solo",
  "Culture",
  "Food",
  "Road Trip",
  "Heritage",
  "Luxury",
];

const sanitizeFileName = (name = "photo.jpg") =>
  name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);

export const validatePhotoFiles = (files = [], existingCount = 0) => {
  const list = Array.from(files || []);
  if (existingCount + list.length > MAX_PHOTOS_PER_MEMORY) {
    return `You can upload up to ${MAX_PHOTOS_PER_MEMORY} photos per memory.`;
  }

  for (const file of list) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `"${file.name}" is not a supported image type. Use JPG, PNG, WebP, or GIF.`;
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      return `"${file.name}" exceeds the 8 MB size limit.`;
    }
  }
  return "";
};

export const uploadMemoryPhotos = async (userId, memoryId, files = [], onProgress) => {
  const list = Array.from(files || []);
  if (!list.length) return [];

  const totalBytes = list.reduce((sum, f) => sum + (f.size || 1), 0);
  const transferredByIndex = new Array(list.length).fill(0);

  const reportOverall = () => {
    if (!onProgress) return;
    const sum = transferredByIndex.reduce((a, b) => a + b, 0);
    onProgress(Math.min(100, Math.round((sum / totalBytes) * 100)));
  };

  const uploads = list.map(
    (file, idx) =>
      new Promise((resolve, reject) => {
        const path = `travelMemories/${userId}/${memoryId}/${Date.now()}_${idx}_${sanitizeFileName(
          file.name
        )}`;
        const storageRef = ref(firebaseStorage, path);
        const task = uploadBytesResumable(storageRef, file, {
          contentType: file.type,
        });

        task.on(
          "state_changed",
          (snapshot) => {
            transferredByIndex[idx] = snapshot.bytesTransferred;
            reportOverall();
          },
          (error) => reject(error),
          async () => {
            try {
              const url = await getDownloadURL(task.snapshot.ref);
              resolve(url);
            } catch (err) {
              reject(err);
            }
          }
        );
      })
  );

  return Promise.all(uploads);
};

export const deleteStoragePhotoByUrl = async (url) => {
  if (!url) return;
  // Only delete objects stored in Firebase Storage (skip external sample URLs)
  const isFirebaseStorageUrl =
    String(url).includes("firebasestorage.googleapis.com") ||
    String(url).includes("firebasestorage.app") ||
    String(url).startsWith("gs://");
  if (!isFirebaseStorageUrl) return;

  try {
    const fileRef = ref(firebaseStorage, url);
    await deleteObject(fileRef);
  } catch (error) {
    if (error?.code !== "storage/object-not-found") {
      console.warn("Storage delete warning:", error?.code || error?.message);
    }
  }
};

// Sort helper: newest created first
const sortMemoriesLatest = (list) =>
  [...list].sort((a, b) => {
    const tDiff = getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt);
    if (tDiff !== 0) return tDiff;
    return String(b.startDate || "").localeCompare(String(a.startDate || ""));
  });

// PUBLIC: Browse all published travel memories (no login required)
export const getPublicMemories = async () => {
  const q = query(collection(firebaseDB, MEMORIES_COL), where("isPublic", "==", true));
  const snap = await getDocs(q);
  return sortMemoriesLatest(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
};

// PUBLIC: Fetch a single published memory by ID (or owner's memory)
export const getPublicMemoryById = async (memoryId) => {
  if (!memoryId) return null;
  const snap = await getDoc(doc(firebaseDB, MEMORIES_COL, memoryId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
};

// Fetch all memories by a specific user (used on both My Travel Posts and public profile)
export const getUserMemories = async (userId, { publicOnly = false } = {}) => {
  if (!userId) return [];
  const constraints = [where("userId", "==", userId)];
  if (publicOnly) constraints.push(where("isPublic", "==", true));
  const q = query(collection(firebaseDB, MEMORIES_COL), ...constraints);
  const snap = await getDocs(q);
  return sortMemoriesLatest(snap.docs.map((item) => ({ id: item.id, ...item.data() })));
};

export const createMemory = async ({ user, profile, data, files = [], onProgress }) => {
  if (!user?.uid) throw new Error("You must be signed in to publish a memory.");

  const docRef = doc(collection(firebaseDB, MEMORIES_COL));
  let uploadedUrls = [];

  try {
    if (files.length > 0) {
      uploadedUrls = await uploadMemoryPhotos(user.uid, docRef.id, files, onProgress);
    }

    const authorName =
      profile?.displayName ||
      user.displayName ||
      user.email?.split("@")[0] ||
      "Traveller";

    const payload = {
      userId: user.uid,
      authorName,
      authorPhoto: profile?.photoURL || user.photoURL || "",
      title: String(data.title || "").trim(),
      destination: String(data.destination || "").trim(),
      category: data.category || "Adventure",
      startDate: data.startDate || "",
      endDate: data.endDate || data.startDate || "",
      description: String(data.description || "").trim(),
      photoUrls: uploadedUrls,
      tags: Array.isArray(data.tags) ? data.tags : [],
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, payload);
    return { id: docRef.id, ...payload };
  } catch (error) {
    if (uploadedUrls.length > 0) {
      await Promise.all(uploadedUrls.map(deleteStoragePhotoByUrl));
    }
    throw error;
  }
};

export const updateMemory = async ({
  memoryId,
  userId,
  data,
  existingUrls = [],
  removedUrls = [],
  newFiles = [],
  onProgress,
}) => {
  if (!memoryId || !userId) throw new Error("Missing memory or user ID.");

  let uploadedUrls = [];
  try {
    if (newFiles.length > 0) {
      uploadedUrls = await uploadMemoryPhotos(userId, memoryId, newFiles, onProgress);
    }

    const photoUrls = [...existingUrls, ...uploadedUrls];
    const payload = {
      title: String(data.title || "").trim(),
      destination: String(data.destination || "").trim(),
      category: data.category || "Adventure",
      startDate: data.startDate || "",
      endDate: data.endDate || data.startDate || "",
      description: String(data.description || "").trim(),
      photoUrls,
      tags: Array.isArray(data.tags) ? data.tags : [],
      updatedAt: serverTimestamp(),
    };

    await updateDoc(doc(firebaseDB, MEMORIES_COL, memoryId), payload);

    if (removedUrls.length > 0) {
      await Promise.all(removedUrls.map(deleteStoragePhotoByUrl));
    }

    return { id: memoryId, userId, ...payload };
  } catch (error) {
    if (uploadedUrls.length > 0) {
      await Promise.all(uploadedUrls.map(deleteStoragePhotoByUrl));
    }
    throw error;
  }
};

export const deleteMemory = async (memory) => {
  if (!memory?.id) return;
  const urls = Array.isArray(memory.photoUrls) ? memory.photoUrls : [];
  if (urls.length > 0) {
    await Promise.all(urls.map(deleteStoragePhotoByUrl));
  }
  await deleteDoc(doc(firebaseDB, MEMORIES_COL, memory.id));
};

// ===========================
// Likes (`memoryLikes`)
// Deterministic doc ID: `${memoryId}_${userId}` prevents duplicate likes
// ===========================
const getLikeDocId = (memoryId, userId) => `${memoryId}_${userId}`;

export const getLikesSummary = async (currentUserId = null) => {
  const snap = await getDocs(collection(firebaseDB, LIKES_COL));
  const counts = {};
  const likedByMe = new Set();

  snap.docs.forEach((d) => {
    const data = d.data();
    if (!data?.memoryId) return;
    counts[data.memoryId] = (counts[data.memoryId] || 0) + 1;
    if (currentUserId && data.userId === currentUserId) {
      likedByMe.add(data.memoryId);
    }
  });

  return { counts, likedByMe };
};

export const getMemoryLikesInfo = async (memoryId, currentUserId = null) => {
  const q = query(collection(firebaseDB, LIKES_COL), where("memoryId", "==", memoryId));
  const snap = await getDocs(q);
  const liked = Boolean(
    currentUserId && snap.docs.some((d) => d.data().userId === currentUserId)
  );
  return { count: snap.size, liked };
};

export const toggleMemoryLike = async (memoryId, userId, currentlyLiked) => {
  if (!memoryId || !userId) throw new Error("Sign in to like memories.");
  const likeRef = doc(firebaseDB, LIKES_COL, getLikeDocId(memoryId, userId));

  if (currentlyLiked) {
    await deleteDoc(likeRef);
    return false;
  }
  await setDoc(likeRef, {
    memoryId,
    userId,
    createdAt: serverTimestamp(),
  });
  return true;
};

// ===========================
// Comments (`memoryComments`)
// ===========================
export const getCommentCounts = async () => {
  const snap = await getDocs(collection(firebaseDB, COMMENTS_COL));
  const counts = {};
  snap.docs.forEach((d) => {
    const mid = d.data()?.memoryId;
    if (mid) counts[mid] = (counts[mid] || 0) + 1;
  });
  return counts;
};

export const getMemoryComments = async (memoryId) => {
  if (!memoryId) return [];
  const q = query(collection(firebaseDB, COMMENTS_COL), where("memoryId", "==", memoryId));
  const snap = await getDocs(q);
  return snap.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => getTimestampMillis(a.createdAt) - getTimestampMillis(b.createdAt));
};

export const addMemoryComment = async ({ memoryId, user, profile, text }) => {
  if (!user?.uid || !memoryId) throw new Error("Sign in to post a comment.");
  const cleaned = String(text || "").trim();
  if (cleaned.length < 2) throw new Error("Comment must be at least 2 characters.");
  if (cleaned.length > 1000) throw new Error("Comment cannot exceed 1000 characters.");

  const authorName =
    profile?.displayName ||
    user.displayName ||
    user.email?.split("@")[0] ||
    "Traveller";

  const payload = {
    memoryId,
    userId: user.uid,
    authorName,
    authorPhoto: profile?.photoURL || user.photoURL || "",
    text: cleaned,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(firebaseDB, COMMENTS_COL), payload);
  return { id: docRef.id, ...payload, createdAt: new Date() };
};

export const updateMemoryComment = async (commentId, text) => {
  const cleaned = String(text || "").trim();
  if (cleaned.length < 2) throw new Error("Comment must be at least 2 characters.");
  if (cleaned.length > 1000) throw new Error("Comment cannot exceed 1000 characters.");
  await updateDoc(doc(firebaseDB, COMMENTS_COL, commentId), {
    text: cleaned,
    updatedAt: serverTimestamp(),
  });
  return cleaned;
};

export const deleteMemoryComment = async (commentId) => {
  await deleteDoc(doc(firebaseDB, COMMENTS_COL, commentId));
};

// ===========================
// Helpers
// ===========================
export const getMemoryYear = (memory) => {
  const source = memory?.startDate || memory?.endDate || "";
  const match = String(source).match(/^(\d{4})-/);
  return match ? match[1] : "";
};

export const getMemoryErrorMessage = (error) => {
  const code = error?.code || "";
  switch (code) {
    case "storage/unauthorized":
      return "Storage permission denied. Deploy storage.rules and verify Firebase Storage is enabled.";
    case "storage/canceled":
      return "Photo upload was cancelled.";
    case "storage/retry-limit-exceeded":
      return "Upload timed out. Check your internet connection and try again.";
    case "storage/quota-exceeded":
      return "Firebase Storage quota exceeded.";
    case "permission-denied":
      return "Permission denied. Deploy the updated firestore.rules for public Travel Memories.";
    default:
      return error?.message || "Something went wrong. Please try again.";
  }
};
