import React, { useMemo, useState } from "react";
import {
  FiActivity,
  FiAward,
  FiCalendar,
  FiCheckCircle,
  FiLayers,
  FiTrendingUp,
  FiUsers,
  FiZap,
} from "react-icons/fi";

const generations = [
  {
    id: 1,
    name: "First Generation",
    tagline: "The Founders",
    period: "2020 - 2021",
    memberCount: 25,
    icon: FiZap,
    description:
      "The starting chapter that formed our values, voice, and community culture.",
    highlights: [
      "Defined core community values",
      "Built initial server structure",
      "Hosted first events",
      "Reached 25 active members",
    ],
    milestones: [
      { title: "Community Founded", date: "Dec 2020" },
      { title: "First Event", date: "Jan 2021" },
      { title: "25 Members", date: "Mar 2021" },
    ],
    members: [
      { name: "Luna", role: "Founder", icon: FiUsers },
      { name: "Stellar", role: "Co-Founder", icon: FiLayers },
      { name: "Nova", role: "Moderator", icon: FiActivity },
      { name: "Eclipse", role: "Organizer", icon: FiCalendar },
    ],
  },
  {
    id: 2,
    name: "Second Generation",
    tagline: "The Expansion",
    period: "2022 - 2023",
    memberCount: 65,
    icon: FiTrendingUp,
    description:
      "A growth stage focused on experimentation, events, and creator-focused collaboration.",
    highlights: [
      "Tripled the member base",
      "Launched creative initiatives",
      "Cross-platform visibility",
      "Rolled out structured moderation",
    ],
    milestones: [
      { title: "50 Members", date: "Apr 2022" },
      { title: "First Art Contest", date: "Jul 2022" },
      { title: "100 Members", date: "Feb 2023" },
    ],
    members: [
      { name: "Orion", role: "Tech Lead", icon: FiLayers },
      { name: "Cosmos", role: "Design Lead", icon: FiAward },
      { name: "Astro", role: "Content", icon: FiActivity },
      { name: "Zenith", role: "Moderator", icon: FiUsers },
    ],
  },
  {
    id: 3,
    name: "Third Generation",
    tagline: "The Evolution",
    period: "2024 - Present",
    memberCount: 120,
    icon: FiAward,
    description:
      "The current chapter focused on consistency, quality experience, and sustainable growth.",
    highlights: [
      "120+ active members",
      "Stable weekly event cadence",
      "Creator and dev projects",
      "Long-term roadmap planning",
    ],
    milestones: [
      { title: "Website Refresh", date: "Mar 2024" },
      { title: "150+ Milestone", date: "Jun 2024" },
      { title: "Community Awards", date: "Sep 2024" },
    ],
    members: [
      { name: "Phoenix", role: "Community Lead", icon: FiUsers },
      { name: "Aurora", role: "Event Lead", icon: FiCalendar },
      { name: "Nebula", role: "Social", icon: FiActivity },
      { name: "Comet", role: "Partnerships", icon: FiCheckCircle },
    ],
  },
];

const Generation = ({ isDarkMode }) => {
  const [activeGenerationId, setActiveGenerationId] = useState(1);

  const activeGeneration = useMemo(
    () => generations.find((generation) => generation.id === activeGenerationId),
    [activeGenerationId]
  );

  return (
    <section className={`relative flex h-screen w-full flex-col overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/bd/eb/18/bdeb18f96ee16fa692fc902bcbc04b1f.jpg)"
              : "url(https://i.pinimg.com/1200x/b0/6e/fb/b06efb5bab572d1b76849eefc8ef7a0c.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/74" : "bg-white/70"}`} />
      </div>

      <div className="relative z-10 flex h-full flex-col px-4 pb-6 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <p
            className={`mb-3 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
              isDarkMode
                ? "border-slate-600/45 bg-slate-900/45 text-slate-200"
                : "border-emerald-300 bg-white/75 text-emerald-800"
            }`}
          >
            <FiLayers className="h-3.5 w-3.5" />
            Timeline
          </p>

          <h2 className={`text-4xl font-bold sm:text-5xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>Generations of Moons</h2>
          <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
            A clean view of how our community progressed through each major chapter.
          </p>

          <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
            {generations.map((generation) => {
              const Icon = generation.icon;
              const active = generation.id === activeGenerationId;

              return (
                <button
                  key={generation.id}
                  onClick={() => setActiveGenerationId(generation.id)}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                    active
                      ? isDarkMode
                        ? "bg-emerald-400 text-slate-950"
                        : "bg-emerald-700 text-white"
                      : isDarkMode
                        ? "bg-slate-900/55 text-slate-200"
                        : "bg-white/80 text-emerald-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {generation.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="scrollbar-hide mt-6 flex-1 overflow-y-auto" onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()}>
          {activeGeneration && (
            <div
              className={`mx-auto w-full max-w-7xl rounded-2xl border p-6 sm:p-8 ${
                isDarkMode ? "border-slate-600/35 bg-slate-900/45" : "border-emerald-300/45 bg-white/80"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className={`text-2xl font-semibold sm:text-3xl ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{activeGeneration.name}</h3>
                  <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{activeGeneration.tagline}</p>
                </div>
                <div className={`rounded-xl px-4 py-2 text-sm ${isDarkMode ? "bg-slate-800 text-slate-200" : "bg-emerald-100 text-emerald-900"}`}>
                  {activeGeneration.period} • {activeGeneration.memberCount} members
                </div>
              </div>

              <p className={`mt-5 text-sm leading-relaxed sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{activeGeneration.description}</p>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <h4 className={`mb-3 text-sm font-semibold uppercase tracking-[0.15em] ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>Highlights</h4>
                  <ul className="space-y-2">
                    {activeGeneration.highlights.map((highlight) => (
                      <li key={highlight} className={`flex items-start gap-2 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
                        <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className={`mb-3 text-sm font-semibold uppercase tracking-[0.15em] ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>Milestones</h4>
                  <div className="space-y-2">
                    {activeGeneration.milestones.map((milestone) => (
                      <div
                        key={milestone.title}
                        className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                          isDarkMode ? "bg-slate-800/70 text-slate-200" : "bg-emerald-100/70 text-emerald-900"
                        }`}
                      >
                        <span>{milestone.title}</span>
                        <span className="text-xs uppercase tracking-[0.12em]">{milestone.date}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className={`mb-3 text-sm font-semibold uppercase tracking-[0.15em] ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>Notable Members</h4>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {activeGeneration.members.map((member) => {
                    const Icon = member.icon;

                    return (
                      <div
                        key={member.name}
                        className={`rounded-lg p-3 ${isDarkMode ? "bg-slate-800/70 text-slate-200" : "bg-emerald-100/70 text-emerald-900"}`}
                      >
                        <Icon className="h-5 w-5" />
                        <p className="mt-2 text-sm font-semibold">{member.name}</p>
                        <p className="text-xs uppercase tracking-[0.1em]">{member.role}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Generation;
