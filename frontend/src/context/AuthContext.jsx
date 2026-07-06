import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("psi_user");
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", localStorage.getItem("psi_theme") === "dark");

    const token = localStorage.getItem("psi_token");
    if (!token) return;

    api
      .get("/auth/me")
      .then(({ data }) => {
        localStorage.setItem("psi_user", JSON.stringify(data));
        setUser(data);
      })
      .catch(() => {
        localStorage.removeItem("psi_token");
        localStorage.removeItem("psi_user");
        setUser(null);
      });
  }, []);

  const value = useMemo(
    () => ({
      user,
      async login(email, password) {
        const { data } = await api.post("/auth/login", { email, password });
        localStorage.setItem("psi_token", data.access_token);
        localStorage.setItem("psi_user", JSON.stringify(data));
        setUser(data);
        return data;
      },
      async register(payload) {
        const { data } = await api.post("/auth/register", payload);
        localStorage.setItem("psi_token", data.access_token);
        localStorage.setItem("psi_user", JSON.stringify(data));
        setUser(data);
        return data;
      },
      logout() {
        localStorage.removeItem("psi_token");
        localStorage.removeItem("psi_user");
        setUser(null);
      },
      toggleTheme() {
        const dark = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", dark);
        localStorage.setItem("psi_theme", dark ? "dark" : "light");
      },
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
