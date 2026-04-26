import React from "react";
import { FiShield, FiStar, FiUsers } from "react-icons/fi";

const teamMembers = [
  {
    name: "Community Owner",
    role: "Owner",
    note: "Guides the vision, values, and long-term direction of Moons.",
    icon: FiStar,
  },
  {
    name: "Operations Admin",
    role: "Admin",
    note: "Keeps systems smooth, coordinated, and production-ready.",
    icon: FiShield,
  },
  {
    name: "Events Admin",
    role: "Admin",
    note: "Plans and executes community events, sessions, and activities.",
    icon: FiUsers,
  },
  {
    name: "Creative Admin",
    role: "Admin",
    note: "Leads visual, content, and storytelling initiatives.",
    icon: FiStar,
  },
];

const OwnerAdminsSection = ({ isDarkMode }) => {
  return (
    <section className={`relative flex h-screen w-full items-center overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/8d/cb/b2/8dcbb2c2dfeaadea40885602cb65831e.jpg)"
              : "url(https://i.pinimg.com/736x/f3/8b/a1/f38ba1116d8a36ed7c8acd01bc2f2efc.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/75" : "bg-white/70"}`} />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <p
          className={`mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
            isDarkMode ? "border-slate-500/40 bg-slate-900/50 text-slate-200" : "border-emerald-400/45 bg-white/80 text-emerald-900"
          }`}
        >
          <FiShield className="h-4 w-4" />
          Leadership
        </p>

        <h2 className={`text-4xl font-bold sm:text-5xl lg:text-6xl ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>
          Owner & Admins
        </h2>
        <p className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
          The team that builds the direction of our community, protects the culture, and keeps everything running.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {teamMembers.map((member) => {
            const Icon = member.icon;

            return (
              <article
                key={member.name}
                className={`rounded-2xl border p-5 ${
                  isDarkMode ? "border-slate-600/35 bg-slate-900/55 text-slate-100" : "border-emerald-400/35 bg-white/85 text-emerald-950"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className={`rounded-xl p-2 ${isDarkMode ? "bg-slate-800" : "bg-emerald-100"}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold">{member.name}</h3>
                      <p className={`text-xs uppercase tracking-[0.16em] ${isDarkMode ? "text-slate-300" : "text-emerald-800"}`}>
                        {member.role}
                      </p>
                    </div>
                  </div>
                </div>
                <p className={`mt-3 text-sm leading-relaxed ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{member.note}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default OwnerAdminsSection;
