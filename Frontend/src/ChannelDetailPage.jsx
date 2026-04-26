import React from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle, FiHash } from "react-icons/fi";
import { channels } from "./channelData";
import { useActivityTracker } from "./hooks/useActivityTracker";

const ChannelDetailPage = () => {
  const { slug } = useParams();
  const channel = channels.find((item) => item.slug === slug);
  useActivityTracker({
    action: "CHANNEL_PAGE_VIEW",
    details: slug ? `Viewed channel page: ${slug}.` : "Viewed channel page.",
    route: slug ? `/channels/${slug}` : "/channels",
  });

  if (!channel) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
        <div className="max-w-lg rounded-2xl border border-slate-700/50 bg-slate-900/60 p-6 text-center">
          <h1 className="text-2xl font-semibold">Channel Not Found</h1>
          <p className="mt-3 text-sm text-slate-300">The requested channel page does not exist.</p>
          <Link to="/" className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-950">
            <FiArrowLeft className="h-4 w-4" />
            Back To Home
          </Link>
        </div>
      </main>
    );
  }

  const Icon = channel.icon;

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 px-4 py-10 sm:px-6">
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(https://i.pinimg.com/736x/57/b6/d5/57b6d5c488bf4988ba762f2be7184f31.jpg)" }}
        />
        <div className="absolute inset-0 bg-slate-950/82" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-slate-500/45 bg-slate-900/60 px-4 py-2 text-sm text-slate-100">
          <FiArrowLeft className="h-4 w-4" />
          Back To Home
        </Link>

        <article className="mt-6 rounded-3xl border border-slate-600/40 bg-slate-900/65 p-6 text-slate-100 sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-slate-800 p-2">
              <Icon className="h-6 w-6" />
            </span>
            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.16em] text-slate-300">{channel.category}</span>
          </div>

          <h1 className="mt-5 text-3xl font-bold sm:text-4xl">{channel.name}</h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">{channel.summary}</p>

          <div className="mt-6">
            <h2 className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-slate-200">
              <FiHash className="h-4 w-4" />
              Channel Highlights
            </h2>
            <ul className="mt-3 space-y-2">
              {channel.highlights.map((highlight) => (
                <li key={highlight} className="flex items-start gap-2 text-sm text-slate-300">
                  <FiCheckCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-300" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>

          {channel.slug === "tbb" && (
            <div className="mt-7">
              <Link
                to="/channels/tbb/chapters"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-300"
              >
                Open Chapter Library
              </Link>
            </div>
          )}
        </article>
      </div>
    </main>
  );
};

export default ChannelDetailPage;
