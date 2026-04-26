import React, { useMemo, useState } from "react";
import { FiArrowRight, FiCalendar, FiMapPin, FiStar, FiUsers } from "react-icons/fi";

const eventData = {
  past: [
    {
      id: 1,
      title: "First Anniversary Celebration",
      date: "December 2021",
      location: "Discord",
      participants: 48,
      description: "Our first major milestone with games, voice rooms, awards, and community highlights.",
      image: "https://i.pinimg.com/736x/a2/b3/c4/a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7.jpg",
      highlight: true,
    },
    {
      id: 2,
      title: "Summer Game Tournament",
      date: "July 2022",
      location: "Online",
      participants: 64,
      description: "Competitive week with bracket rounds and final leaderboards.",
      image: "https://i.pinimg.com/736x/b3/c4/d5/b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8.jpg",
      highlight: false,
    },
    {
      id: 3,
      title: "Movie Marathon Night",
      date: "October 2022",
      location: "Watch Party",
      participants: 35,
      description: "A 12-hour anime marathon with social sessions and live chat.",
      image: "https://i.pinimg.com/736x/c4/d5/e6/c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9.jpg",
      highlight: false,
    },
  ],
  upcoming: [
    {
      id: 4,
      title: "Spring Community Week",
      date: "April 2026",
      location: "Online + Voice Rooms",
      participants: "Open",
      description: "Daily mini-events, themed challenges, and creator spotlights.",
      image: "https://i.pinimg.com/736x/b9/c0/d1/b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4.jpg",
      highlight: true,
    },
    {
      id: 5,
      title: "Annual Gathering",
      date: "December 2026",
      location: "TBA",
      participants: "Open",
      description: "The biggest yearly meetup with roadmap reveals and awards.",
      image: "https://i.pinimg.com/736x/a8/b9/c0/a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3.jpg",
      highlight: false,
    },
  ],
};

const Events = ({ isDarkMode }) => {
  const [activeTab, setActiveTab] = useState("past");

  const displayEvents = useMemo(() => eventData[activeTab], [activeTab]);

  return (
    <section className={`relative flex h-screen w-full flex-col overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/b5/88/b0/b588b01f7c55d0d69c0228ea18eb7ae6.jpg)"
              : "url(https://i.pinimg.com/736x/e8/7c/72/e87c7213320b3bb052a617945457ec95.jpg)",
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
            <FiCalendar className="h-3.5 w-3.5" />
            Events Timeline
          </p>

          <h2 className={`text-4xl font-bold sm:text-5xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>Events & Celebrations</h2>
          <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
            From throwback moments to upcoming experiences, this is where community memories are made.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {[
              { key: "past", label: "Past Events" },
              { key: "upcoming", label: "Upcoming Events" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition ${
                  activeTab === tab.key
                    ? isDarkMode
                      ? "bg-emerald-400 text-slate-950"
                      : "bg-emerald-700 text-white"
                    : isDarkMode
                      ? "bg-slate-900/55 text-slate-200"
                      : "bg-white/80 text-emerald-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="scrollbar-hide mt-6 flex-1 overflow-y-auto" onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()}>
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {displayEvents.map((event) => (
              <article
                key={event.id}
                className={`overflow-hidden rounded-2xl border ${
                  isDarkMode ? "border-slate-600/35 bg-slate-900/45" : "border-emerald-300/45 bg-white/78"
                }`}
              >
                <div className="relative h-44 overflow-hidden">
                  <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${event.image})` }} />
                  <div className={`absolute inset-0 ${isDarkMode ? "bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" : "bg-gradient-to-t from-white via-white/35 to-transparent"}`} />
                  {event.highlight && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-1 text-xs font-semibold text-slate-950">
                      <FiStar className="h-3.5 w-3.5" />
                      Highlight
                    </span>
                  )}
                </div>

                <div className="p-5">
                  <h3 className={`text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{event.title}</h3>
                  <p className={`mt-2 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{event.description}</p>

                  <ul className={`mt-4 space-y-2 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
                    <li className="flex items-center gap-2">
                      <FiCalendar className="h-4 w-4" /> {event.date}
                    </li>
                    <li className="flex items-center gap-2">
                      <FiMapPin className="h-4 w-4" /> {event.location}
                    </li>
                    <li className="flex items-center gap-2">
                      <FiUsers className="h-4 w-4" /> {event.participants} participants
                    </li>
                  </ul>

                  {activeTab === "upcoming" && (
                    <button
                      className={`mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] ${
                        isDarkMode ? "bg-emerald-400 text-slate-950" : "bg-emerald-700 text-white"
                      }`}
                    >
                      Learn More
                      <FiArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Events;
