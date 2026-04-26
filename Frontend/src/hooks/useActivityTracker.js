import { useEffect } from "react";
import { recordActivity } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export const useActivityTracker = ({ action, details, route }) => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !action) {
      return;
    }

    const normalizedRoute = route || window.location.pathname;
    const storageKey = `activity:${action}:${normalizedRoute}`;

    if (sessionStorage.getItem(storageKey)) {
      return;
    }

    sessionStorage.setItem(storageKey, "1");

    recordActivity({ action, details, route: normalizedRoute }).catch(() => {
      sessionStorage.removeItem(storageKey);
    });
  }, [action, details, isAuthenticated, route]);
};
