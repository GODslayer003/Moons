import React from "react";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiHash } from "react-icons/fi";
import { channels } from "./channelData";

const OurChannelsSection = ({ isDarkMode }) => {
  const navigate = useNavigate();

  return (
    <section className={`relative flex h-screen w-full flex-col overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/59/12/57/59125766dabbb57bc2ea42e1316a8c5d.jpg)"
              : "url(https://i.pinimg.com/736x/2d/af/b8/2dafb8e1f08ee0cbfd2e57cab8a76a32.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/78" : "bg-white/72"}`} />
      </div>

      <div className="relative z-10 flex h-full flex-col px-4 pb-6 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <p
            className={`mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
              isDarkMode ? "border-slate-500/40 bg-slate-900/50 text-slate-200" : "border-emerald-400/45 bg-white/80 text-emerald-900"
            }`}
          >
            <FiHash className="h-4 w-4" />
            Community Spaces
          </p>
          <h2 className={`text-4xl font-bold sm:text-5xl ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>Our Channels</h2>
          <p className={`mt-4 max-w-2xl text-sm leading-relaxed sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
            Explore our channels: The Battle Begins, NovelDen, Gaming, Creativity, Manhwa/Manga, Events, and more.
          </p>
        </div>

        <div className="scrollbar-hide mt-6 flex-1 overflow-y-auto" onWheel={(event) => event.stopPropagation()} onTouchMove={(event) => event.stopPropagation()}>
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 pb-2 sm:grid-cols-2 xl:grid-cols-3">
            {channels.map((channel) => {
              const Icon = channel.icon;

              return (
                <button
                  key={channel.slug}
                  type="button"
                  onClick={() => navigate(channel.path || `/channels/${channel.slug}`)}
                  className={`rounded-2xl border p-5 text-left transition hover:scale-[1.01] ${
                    isDarkMode
                      ? "border-slate-600/35 bg-slate-900/55 text-slate-100 hover:bg-slate-900/70"
                      : "border-emerald-400/35 bg-white/85 text-emerald-950 hover:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className={`rounded-xl p-2 ${isDarkMode ? "bg-slate-800" : "bg-emerald-100"}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-[0.15em] ${isDarkMode ? "bg-slate-800 text-slate-300" : "bg-emerald-100 text-emerald-800"}`}>
                      {channel.category}
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-semibold">{channel.name}</h3>
                  <p className={`mt-2 text-sm leading-relaxed ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{channel.summary}</p>

                  <div className={`mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] ${isDarkMode ? "text-slate-200" : "text-emerald-900"}`}>
                    Open Channel Page
                    <FiArrowRight className="h-4 w-4" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default OurChannelsSection;
