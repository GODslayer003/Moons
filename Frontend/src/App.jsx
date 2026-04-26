import React, { useEffect, useState } from "react";
import { FaPeopleGroup, FaRegCompass, FaSeedling } from "react-icons/fa6";
import { HiArrowLongDown } from "react-icons/hi2";
import Generation from "./Generation";
import Navigation from "./Navigation";
import OurChannelsSection from "./OurChannelsSection";
import OwnerAdminsSection from "./OwnerAdminsSection";
import OwnersMessageSection from "./OwnersMessageSection";
import Section from "./Section";
import { useSiteSettings } from "./context/SiteSettingsContext";
import { useActivityTracker } from "./hooks/useActivityTracker";

const App = () => {
  const [currentSection, setCurrentSection] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const { isDarkMode } = useSiteSettings();
  useActivityTracker({
    action: "HOME_PAGE_VIEW",
    details: "Visited home page.",
    route: "/",
  });

  const sections = [
    {
      id: "origins",
      title: "Moons",
      subtitle: "01 / Beginning",
      description:
        "A space built on friendship, creativity, and respect. Every story in our community starts with people choosing to build together.",
      bgImageDark: "https://i.pinimg.com/736x/f4/59/56/f45956eb387c0f81cbc552c275e62930.jpg",
      bgImageLight: "https://i.pinimg.com/1200x/84/b2/16/84b2166f8a4c4d3a09e2f028a530e4ff.jpg",
      stats: [
        { label: "2020 Founded", icon: FaSeedling },
        { label: "Active Core Team", icon: FaPeopleGroup },
      ],
    },
    {
      id: "growth",
      title: "Evolution",
      subtitle: "02 / Growth",
      description:
        "We expanded from a small circle into a multi-interest community across art, gaming, discussion, and events.",
      bgImageDark: "https://i.pinimg.com/736x/e1/86/47/e18647d23264f0e20b04f30b548e8a9c.jpg",
      bgImageLight: "https://i.pinimg.com/736x/73/58/63/735863b77f59aaf07dd9ed58a97d6867.jpg",
      stats: [
        { label: "Cross-Platform Presence", icon: FaRegCompass },
        { label: "Member-Led Projects", icon: FaPeopleGroup },
      ],
    },
    {
      id: "journey",
      title: "Journey",
      subtitle: "03 / Momentum",
      description:
        "We face challenges, adapt quickly, and keep moving. Moons is stronger because everyone contributes and supports each other.",
      bgImageDark: "https://i.pinimg.com/736x/aa/8f/bc/aa8fbcdd8218cc3b2e9c7ec9cb3859e1.jpg",
      bgImageLight: "https://i.pinimg.com/736x/e8/3c/b0/e83cb04eee770ef8200d016cd50722d8.jpg",
      cta: "Join The Community",
      stats: [
        { label: "Weekly Activity", icon: FaSeedling },
        { label: "Community First", icon: FaPeopleGroup },
      ],
    },
    { id: "generation", isGeneration: true },
    { id: "owner-admins", isOwnerAdmins: true },
    { id: "channels", isChannels: true },
    { id: "owners-message", isOwnersMessage: true },
  ];

  useEffect(() => {
    const handleWheel = (event) => {
      if (isAnimating) return;

      if (event.deltaY > 0 && currentSection < sections.length - 1) {
        navigateToSection(currentSection + 1);
      } else if (event.deltaY < 0 && currentSection > 0) {
        navigateToSection(currentSection - 1);
      }
    };

    const handleKeyDown = (event) => {
      if (isAnimating) return;

      if ((event.key === "ArrowDown" || event.key === "PageDown") && currentSection < sections.length - 1) {
        navigateToSection(currentSection + 1);
      } else if ((event.key === "ArrowUp" || event.key === "PageUp") && currentSection > 0) {
        navigateToSection(currentSection - 1);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [currentSection, isAnimating, sections.length]);

  const navigateToSection = (index) => {
    if (index === currentSection || isAnimating) return;

    setIsAnimating(true);
    setCurrentSection(index);
    setTimeout(() => setIsAnimating(false), 850);
  };

  return (
    <div className={`relative h-screen w-full overflow-hidden transition-colors duration-700 ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <Navigation isDarkMode={isDarkMode} />

      <div className="fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col gap-3 sm:flex">
        {sections.map((section, index) => (
          <button
            key={section.id}
            onClick={() => navigateToSection(index)}
            className={`w-2 rounded-full transition-all ${
              currentSection === index
                ? isDarkMode
                  ? "h-10 bg-emerald-400"
                  : "h-10 bg-emerald-700"
                : isDarkMode
                  ? "h-2 bg-slate-500/60 hover:bg-slate-300"
                  : "h-2 bg-emerald-300 hover:bg-emerald-500"
            }`}
            aria-label={`Go to section ${index + 1}`}
          />
        ))}
      </div>

      <div className="relative h-full w-full transition-transform duration-700 ease-in-out" style={{ transform: `translateY(-${currentSection * 100}vh)` }}>
        {sections.map((section, index) => {
          if (section.isGeneration) return <Generation key={section.id} isDarkMode={isDarkMode} />;
          if (section.isOwnerAdmins) return <OwnerAdminsSection key={section.id} isDarkMode={isDarkMode} />;
          if (section.isChannels) return <OurChannelsSection key={section.id} isDarkMode={isDarkMode} />;
          if (section.isOwnersMessage) return <OwnersMessageSection key={section.id} isDarkMode={isDarkMode} />;

          return (
            <Section
              key={section.id}
              section={section}
              isActive={currentSection === index}
              index={index}
              totalSections={sections.length}
              isDarkMode={isDarkMode}
            />
          );
        })}
      </div>

      {currentSection < sections.length - 1 && (
        <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 animate-bounce sm:bottom-6">
          <div
            className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs uppercase tracking-[0.2em] ${
              isDarkMode
                ? "border-slate-600/40 bg-slate-900/70 text-slate-200"
                : "border-emerald-300 bg-white/75 text-emerald-900"
            }`}
          >
            Scroll
            <HiArrowLongDown className="h-4 w-4" />
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
