import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { firebaseAuth } from "../fireBase/fireBase";
import { AuthContext } from "./authContextInstance";
import {
  getUserProfile,
  resolveIsAdmin,
  syncUserProfile,
} from "../services/userService";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadUserMeta = useCallback(async (currentUser) => {
    if (!currentUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }

    try {
      const synced = await syncUserProfile(currentUser);
      setProfile(synced);
      const adminFlag = await resolveIsAdmin(currentUser, synced);
      setIsAdmin(adminFlag);
    } catch {
      // Keep auth working even if Firestore rules block profile read/write initially
      setProfile(null);
      const adminFlag = await resolveIsAdmin(currentUser, null);
      setIsAdmin(adminFlag);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!firebaseAuth.currentUser) return;
    try {
      const fresh = await getUserProfile(firebaseAuth.currentUser.uid);
      if (fresh) {
        setProfile(fresh);
        const adminFlag = await resolveIsAdmin(firebaseAuth.currentUser, fresh);
        setIsAdmin(adminFlag);
      }
    } catch {
      // Ignore refresh failure gracefully
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (currentUser) => {
      setUser(currentUser);
      await loadUserMeta(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadUserMeta]);

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
