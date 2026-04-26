import React from "react";
import { FiMoon, FiSun, FiVolume2, FiVolumeX } from "react-icons/fi";
import { useSiteSettings } from "./context/SiteSettingsContext";

const GlobalSiteControls = () => {
  const { isDarkMode, isMuted, toggleMuted, toggleTheme } = useSiteSettings();

  return (
    <div className="fixed bottom-6 right-4 z-[60] flex flex-col gap-3 sm:right-8 sm:bottom-8">
      <button
        onClick={toggleTheme}
        className={`rounded-full border p-3 transition hover:scale-105 ${
          isDarkMode ? "border-slate-600/40 bg-slate-800/70 text-slate-100" : "border-emerald-300 bg-white/90 text-emerald-900"
        }`}
        aria-label="Toggle theme"
      >
        {isDarkMode ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
      </button>

      <button
        onClick={toggleMuted}
        className={`rounded-full border p-3 transition hover:scale-105 ${
          isDarkMode ? "border-slate-600/40 bg-slate-800/70 text-slate-100" : "border-emerald-300 bg-white/90 text-emerald-900"
        }`}
        aria-label="Toggle sound"
      >
        {isMuted ? <FiVolumeX className="h-5 w-5" /> : <FiVolume2 className="h-5 w-5" />}
      </button>
    </div>
  );
};

export default GlobalSiteControls;

