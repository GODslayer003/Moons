import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import natureAudio from "../nature.mp4";

const SiteSettingsContext = createContext(null);

const readStoredBoolean = (key, fallbackValue) => {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return fallbackValue;
    return value === "true";
  } catch (_error) {
    return fallbackValue;
  }
};

export const SiteSettingsProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => readStoredBoolean("site-theme-dark", true));
  const [isMuted, setIsMuted] = useState(() => readStoredBoolean("site-audio-muted", false));
  const [audioStarted, setAudioStarted] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("site-theme-dark", String(isDarkMode));
    } catch (_error) {
      // Ignore storage write errors.
    }
  }, [isDarkMode]);

  useEffect(() => {
    try {
      localStorage.setItem("site-audio-muted", String(isMuted));
    } catch (_error) {
      // Ignore storage write errors.
    }
  }, [isMuted]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("theme-dark");
      root.classList.remove("theme-light");
      return;
    }
    root.classList.add("theme-light");
    root.classList.remove("theme-dark");
  }, [isDarkMode]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = 0.35;
  }, []);

  useEffect(() => {
    const startupEvents = ["click", "touchstart", "keydown", "wheel", "pointerdown"];

    const startAudio = () => {
      if (!audioRef.current || isMuted || audioStarted) return;

      audioRef.current
        .play()
        .then(() => setAudioStarted(true))
        .catch(() => {
          // Browser blocked autoplay until user interaction.
        });
    };

    startAudio();

    startupEvents.forEach((eventName) => {
      window.addEventListener(eventName, startAudio, {
        once: true,
        passive: eventName === "touchstart" || eventName === "wheel",
      });
    });

    return () => {
      startupEvents.forEach((eventName) => {
        window.removeEventListener(eventName, startAudio);
      });
    };
  }, [audioStarted, isMuted]);

  useEffect(() => {
    if (!audioRef.current) return;

    if (isMuted) {
      audioRef.current.pause();
      return;
    }

    audioRef.current.play().catch(() => {
      // User interaction may still be needed on some browsers.
    });
  }, [isMuted]);

  const value = useMemo(
    () => ({
      isDarkMode,
      isMuted,
      setIsDarkMode,
      setIsMuted,
      toggleTheme: () => setIsDarkMode((prev) => !prev),
      toggleMuted: () => setIsMuted((prev) => !prev),
    }),
    [isDarkMode, isMuted]
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
      <audio ref={audioRef} src={natureAudio} loop preload="auto" />
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (!context) {
    throw new Error("useSiteSettings must be used within SiteSettingsProvider.");
  }
  return context;
};

