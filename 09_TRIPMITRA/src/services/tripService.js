import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";
import { trips as localTrips } from "../data/Trip";

const COLLECTION = "trips";

// Reads trips from Firestore when available, seamlessly merging with the local 16-trip catalog
export const getAllTrips = async () => {
  try {
    const snap = await getDocs(collection(firebaseDB, COLLECTION));
    if (snap.empty) {
      return localTrips;
    }

    const remoteMap = new Map();
    snap.docs.forEach((item) => {
      const data = item.data();
      const id = Number(data.id ?? item.id);
      remoteMap.set(id, { ...data, id, docId: item.id, source: "firestore" });
    });

    // Preserve any local catalog trips not yet overridden in Firestore
    const merged = localTrips.map((local) =>
      remoteMap.has(local.id) ? remoteMap.get(local.id) : local
    );

    remoteMap.forEach((remote, id) => {
      if (!localTrips.some((t) => t.id === id)) {
        merged.push(remote);
      }
    });

    return merged.filter((t) => !t.deleted).sort((a, b) => Number(a.id) - Number(b.id));
  } catch {
    // Graceful fallback if Firestore rules block or offline
    return localTrips;
  }
};

export const getTripByIdMerged = async (tripId) => {
  const all = await getAllTrips();
  return all.find((t) => Number(t.id) === Number(tripId)) || null;
};

export const saveTripToFirestore = async (tripData, isEdit = false) => {
  const numericId = Number(tripData.id || Date.now());
  const docRef = doc(firebaseDB, COLLECTION, String(numericId));
  const payload = {
    ...tripData,
    id: numericId,
    price: Number(tripData.price),
    rating: Number(tripData.rating || 4.8),
    deleted: false,
    updatedAt: serverTimestamp(),
  };

  if (isEdit) {
    await updateDoc(docRef, payload);
  } else {
    await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
  }
  return payload;
};

export const deleteTripFromFirestore = async (tripId) => {
  const docRef = doc(firebaseDB, COLLECTION, String(tripId));
  // Soft-mark deleted if it belongs to local catalog so it stays hidden
  const isLocal = localTrips.some((t) => t.id === Number(tripId));
  if (isLocal) {
    await setDoc(docRef, { id: Number(tripId), deleted: true, updatedAt: serverTimestamp() }, { merge: true });
  } else {
    await deleteDoc(docRef);
  }
};
