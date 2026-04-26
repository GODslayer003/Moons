import React, { useMemo } from "react";
import { FiArrowRight } from "react-icons/fi";

const Section = ({ section, isActive, index, totalSections, isDarkMode }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: 14 }, () => ({
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: `${Math.random() * 3}s`,
        duration: `${3 + Math.random() * 4}s`,
      })),
    []
  );

  return (
    <section className="relative flex h-screen w-full items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-700"
          style={{
            backgroundImage: `url(${isDarkMode ? section.bgImageDark : section.bgImageLight})`,
            opacity: isActive ? 1 : 0.75,
          }}
        />
        <div
          className={`absolute inset-0 ${
            isDarkMode
              ? "bg-gradient-to-br from-slate-950/70 via-slate-900/35 to-slate-950/75"
              : "bg-gradient-to-br from-white/55 via-emerald-100/20 to-white/65"
          }`}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {particles.map((particle, idx) => (
          <span
            key={`particle-${idx}`}
            className={`absolute h-1 w-1 animate-pulse rounded-full ${
              isDarkMode ? "bg-emerald-200/30" : "bg-emerald-600/30"
            }`}
            style={{
              left: particle.left,
              top: particle.top,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10">
          <div className={`transition-all duration-700 ${isActive ? "translate-x-0 opacity-100" : "-translate-x-10 opacity-0"}`}>
            <p
              className={`mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
                isDarkMode
                  ? "border-emerald-400/30 bg-slate-900/35 text-emerald-200"
                  : "border-emerald-400/40 bg-white/65 text-emerald-800"
              }`}
            >
              {section.subtitle}
            </p>

            <h1
              className={`mb-6 text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl ${
                isDarkMode ? "text-slate-50" : "text-emerald-950"
              }`}
            >
              {section.title}
            </h1>

            <p className={`max-w-2xl text-base leading-relaxed sm:text-lg ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>
              {section.description}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              {section.stats?.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm ${
                      isDarkMode
                        ? "border-slate-500/40 bg-slate-900/45 text-slate-100"
                        : "border-emerald-300/60 bg-white/75 text-emerald-900"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>

            {section.cta && (
              <button
                className={`group mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition hover:scale-[1.02] ${
                  isDarkMode ? "bg-emerald-400 text-slate-950 hover:bg-emerald-300" : "bg-emerald-700 text-white hover:bg-emerald-800"
                }`}
              >
                {section.cta}
                <FiArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </button>
            )}
          </div>

        </div>
      </div>

      <div
        className={`absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-xs tracking-[0.2em] ${
          isDarkMode ? "bg-slate-900/60 text-slate-200" : "bg-white/70 text-emerald-800"
        }`}
      >
        {String(index + 1).padStart(2, "0")} / {String(totalSections).padStart(2, "0")}
      </div>
    </section>
  );
};

export default Section;
