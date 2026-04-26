import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProfile } from "../api/auth";

const AuthContext = createContext(null);

const safeParseUser = (value) => {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_error) {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [user, setUser] = useState(() => safeParseUser(localStorage.getItem("user")));
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const persistAuth = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem("token", nextToken);
    } else {
      localStorage.removeItem("token");
    }

    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("user");
    }

    setToken(nextToken || "");
    setUser(nextUser || null);
  }, []);

  const logout = useCallback(() => {
    persistAuth("", null);
  }, [persistAuth]);

  const login = useCallback(
    ({ token: nextToken, user: nextUser }) => {
      persistAuth(nextToken || "", nextUser || null);
    },
    [persistAuth]
  );

  const updateUser = useCallback(
    (nextUser) => {
      setUser((prevUser) => {
        const resolvedUser = typeof nextUser === "function" ? nextUser(prevUser) : nextUser;

        if (!resolvedUser) {
          localStorage.removeItem("user");
          return null;
        }

        localStorage.setItem("user", JSON.stringify(resolvedUser));
        return resolvedUser;
      });
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!token) {
      setIsAuthLoading(false);
      return null;
    }

    try {
      const response = await getProfile();
      const profile = response?.data?.user || null;

      if (profile) {
        updateUser(profile);
      }

      return response?.data || null;
    } catch (_error) {
      logout();
      return null;
    } finally {
      setIsAuthLoading(false);
    }
  }, [logout, token, updateUser]);

  useEffect(() => {
    let isMounted = true;

    const bootstrap = async () => {
      if (!token) {
        setIsAuthLoading(false);
        return;
      }

      try {
        const response = await getProfile();

        if (!isMounted) return;

        const profile = response?.data?.user || null;

        if (profile) {
          setUser(profile);
          localStorage.setItem("user", JSON.stringify(profile));
        }
      } catch (_error) {
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setIsAuthLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      isMounted = false;
    };
  }, [logout, token]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === "token") {
        setToken(localStorage.getItem("token") || "");
      }

      if (event.key === "user") {
        setUser(safeParseUser(localStorage.getItem("user")));
      }
    };

    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      isAuthLoading,
      login,
      logout,
      updateUser,
      refreshProfile,
    }),
    [isAuthLoading, login, logout, refreshProfile, token, updateUser, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
