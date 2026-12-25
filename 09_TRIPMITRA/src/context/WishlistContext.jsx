import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";
import { WishlistContext } from "./wishlistContextInstance";
import {
  addToWishlist,
  getUserWishlist,
  removeFromWishlist,
} from "../services/wishlistService";

const WishlistProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [rawItems, setRawItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const items = useMemo(() => (user?.uid ? rawItems : []), [user, rawItems]);

  const refreshWishlist = useCallback(async () => {
    if (!user?.uid) {
      setRawItems([]);
      return;
    }

    setLoading(true);
    try {
      const list = await getUserWishlist(user.uid);
      setRawItems(list);
    } catch (error) {
      console.error("Wishlist load error:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    getUserWishlist(user.uid)
      .then((list) => {
        if (active) setRawItems(list);
      })
      .catch((error) => {
        console.error("Wishlist load error:", error);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const wishlistIds = useMemo(
    () => new Set(items.map((item) => Number(item.tripId))),
    [items]
  );

  const toggleWishlist = useCallback(
    async (trip) => {
      if (!user?.uid) {
        return { ok: false, reason: "auth_required" };
      }
      const tripId = Number(trip.id);
      if (wishlistIds.has(tripId)) {
        await removeFromWishlist(user.uid, tripId);
        setRawItems((prev) => prev.filter((item) => Number(item.tripId) !== tripId));
        return { ok: true, saved: false };
      }
      const created = await addToWishlist(user.uid, trip);
      setRawItems((prev) => [created, ...prev.filter((i) => Number(i.tripId) !== tripId)]);
      return { ok: true, saved: true };
    },
    [user, wishlistIds]
  );

  const removeItem = useCallback(
    async (tripId) => {
      if (!user?.uid) return;
      await removeFromWishlist(user.uid, Number(tripId));
      setRawItems((prev) => prev.filter((item) => Number(item.tripId) !== Number(tripId)));
    },
    [user]
  );

  return (
    <WishlistContext.Provider
      value={{ items, wishlistIds, loading, toggleWishlist, removeItem, refreshWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export default WishlistProvider;
