import { createContext, useContext, useEffect, useState } from "react";
import api from "../api";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("sahulat_token")) api.get("/auth/me").then(r => setUser(r.data.user)).catch(() => localStorage.removeItem("sahulat_token")).finally(() => setLoading(false));
    else setLoading(false);
  }, []);
  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("sahulat_token", data.token); setUser(data.user); return data.user;
  };
  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("sahulat_token", data.token); setUser(data.user); return data.user;
  };
  const logout = () => { localStorage.removeItem("sahulat_token"); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, logout, refresh: async () => setUser((await api.get("/auth/me")).data.user) }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
