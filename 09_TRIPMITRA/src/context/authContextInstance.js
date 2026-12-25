import { createContext } from "react";

export const AuthContext = createContext({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  refreshProfile: async () => {},
});
