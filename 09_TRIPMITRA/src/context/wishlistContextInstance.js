import { createContext } from "react";

export const WishlistContext = createContext({
  items: [],
  wishlistIds: new Set(),
  loading: false,
  toggleWishlist: async () => {},
  removeItem: async () => {},
  refreshWishlist: async () => {},
});
