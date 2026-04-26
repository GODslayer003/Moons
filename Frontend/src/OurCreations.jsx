import React, { useMemo, useState } from "react";
import { FiCode, FiFilm, FiHeart, FiImage, FiMusic, FiPenTool, FiStar } from "react-icons/fi";

const categories = [
  { id: "all", label: "All", icon: FiStar },
  { id: "art", label: "Art", icon: FiPenTool },
  { id: "edits", label: "Edits", icon: FiImage },
  { id: "music", label: "Music", icon: FiMusic },
  { id: "videos", label: "Videos", icon: FiFilm },
  { id: "code", label: "Code", icon: FiCode },
];

const creations = [
  {
    id: 1,
    title: "Moonlight Dreams",
    creator: "Luna",
    category: "art",
    image: "https://i.pinimg.com/736x/8b/9c/7d/8b9c7d6e5f4a3b2c1d0e9f8a7b6c5d4e.jpg",
    likes: 245,
    gradient: "from-emerald-500 to-cyan-500",
  },
  {
    id: 2,
    title: "Night Sky Edit",
    creator: "Stellar",
    category: "edits",
    image: "https://i.pinimg.com/736x/7c/8d/6e/7c8d6e5f4a3b2c1d0e9f8a7b6c5d4e3f.jpg",
    likes: 189,
    gradient: "from-blue-500 to-indigo-500",
  },
  {
    id: 3,
    title: "Cosmic Melody",
    creator: "Nova",
    category: "music",
    image: "https://i.pinimg.com/736x/6d/7e/5f/6d7e5f4a3b2c1d0e9f8a7b6c5d4e3f2a.jpg",
    likes: 312,
    gradient: "from-orange-500 to-red-500",
  },
  {
    id: 4,
    title: "Moons Intro Video",
    creator: "Eclipse",
    category: "videos",
    image: "https://i.pinimg.com/736x/5e/6f/4a/5e6f4a3b2c1d0e9f8a7b6c5d4e3f2a1b.jpg",
    likes: 421,
    gradient: "from-violet-500 to-fuchsia-500",
  },
  {
    id: 5,
    title: "Community Bot",
    creator: "Orion",
    category: "code",
    image: "https://i.pinimg.com/736x/4f/5a/3b/4f5a3b2c1d0e9f8a7b6c5d4e3f2a1b0c.jpg",
    likes: 167,
    gradient: "from-sky-500 to-cyan-500",
  },
  {
    id: 6,
    title: "Starlight Portrait",
    creator: "Cosmos",
    category: "art",
    image: "https://i.pinimg.com/736x/3a/4b/2c/3a4b2c1d0e9f8a7b6c5d4e3f2a1b0c9d.jpg",
    likes: 298,
    gradient: "from-teal-500 to-emerald-500",
  },
];

const OurCreations = ({ isDarkMode }) => {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredCreations = useMemo(
    () => (activeCategory === "all" ? creations : creations.filter((creation) => creation.category === activeCategory)),
    [activeCategory]
  );

  return (
    <section className={`relative flex h-screen w-full flex-col overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/ab/1b/42/ab1b42789b15bca23a0dc3a87e83eb39.jpg)"
              : "url(https://i.pinimg.com/1200x/6c/12/a3/6c12a3722b639a8e052adabe8779f24b.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/72" : "bg-white/70"}`} />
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
            <FiStar className="h-3.5 w-3.5" />
            Community Showcase
          </p>
          <h2 className={`text-4xl font-bold sm:text-5xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>Our Creations</h2>
          <p className={`mt-2 max-w-2xl text-sm sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
            A curated stream of community art, edits, music, and tools built by members.
          </p>

          <div className="mt-6 flex flex-wrap gap-2 sm:gap-3">
            {categories.map((category) => {
              const Icon = category.icon;
              const active = activeCategory === category.id;

              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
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
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="scrollbar-hide mt-6 flex-1 overflow-y-auto"
          onWheel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
        >
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 pb-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCreations.map((creation) => (
              <article
                key={creation.id}
                className={`group overflow-hidden rounded-2xl border ${
                  isDarkMode ? "border-slate-600/35 bg-slate-900/45" : "border-emerald-300/45 bg-white/78"
                }`}
              >
                <div className="relative h-52 overflow-hidden">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url(${creation.image})` }}
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${isDarkMode ? "from-slate-950 via-slate-950/40 to-transparent" : "from-white via-white/35 to-transparent"}`} />
                  <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs text-white">
                    <FiHeart className="h-3.5 w-3.5 text-rose-300" />
                    {creation.likes}
                  </div>
                </div>

                <div className="p-5">
                  <h3 className={`text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{creation.title}</h3>
                  <p className={`mt-1 text-sm ${isDarkMode ? "text-slate-300" : "text-emerald-800"}`}>by {creation.creator}</p>
                  <div className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs uppercase tracking-[0.12em] ${isDarkMode ? "bg-slate-800 text-slate-200" : "bg-emerald-100 text-emerald-800"}`}>
                    {creation.category}
                  </div>
                </div>

                <div className={`h-1 w-full bg-gradient-to-r ${creation.gradient}`} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurCreations;
