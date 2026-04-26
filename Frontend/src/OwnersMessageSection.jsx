import React from "react";
import { FiMessageCircle, FiMessageSquare } from "react-icons/fi";

const OwnersMessageSection = ({ isDarkMode }) => {
  return (
    <section className={`relative flex h-screen w-full items-center overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/2b/41/31/2b41318163e63e2ed31a6f77e9ef24f0.jpg)"
              : "url(https://i.pinimg.com/736x/e8/0c/3b/e80c3b4798353ca74d44c4220f76ea8a.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/78" : "bg-white/70"}`} />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <p
          className={`mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
            isDarkMode ? "border-slate-500/40 bg-slate-900/50 text-slate-200" : "border-emerald-400/45 bg-white/80 text-emerald-900"
          }`}
        >
          <FiMessageCircle className="h-4 w-4" />
          Owner's Message
        </p>

        <article
          className={`rounded-3xl border p-6 sm:p-8 ${
            isDarkMode ? "border-slate-600/35 bg-slate-900/55 text-slate-100" : "border-emerald-400/35 bg-white/88 text-emerald-950"
          }`}
        >
          <FiMessageSquare className={`h-8 w-8 ${isDarkMode ? "text-slate-300" : "text-emerald-700"}`} />
          <p className={`mt-4 text-base leading-relaxed sm:text-lg ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>
            Thank you for being part of Moons. Every message, every contribution, and every moment shared here helps
            shape this community. We are committed to keeping this space safe, creative, and meaningful for everyone.
          </p>
          <p className={`mt-6 text-sm uppercase tracking-[0.16em] ${isDarkMode ? "text-slate-300" : "text-emerald-800"}`}>
            With respect, Owner & Admin Team
          </p>
        </article>
      </div>
    </section>
  );
};

export default OwnersMessageSection;
