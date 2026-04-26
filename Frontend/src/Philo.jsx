import React, { useEffect, useState } from "react";
import { FiBookOpen, FiMessageSquare, FiStar } from "react-icons/fi";

const quotes = [
  { text: "The only true wisdom is in knowing you know nothing.", author: "Socrates", theme: "Knowledge" },
  { text: "Nature does not hurry, yet everything is accomplished.", author: "Lao Tzu", theme: "Patience" },
  { text: "In every walk with nature, one receives far more than he seeks.", author: "John Muir", theme: "Nature" },
  { text: "The quieter you become, the more you can hear.", author: "Ram Dass", theme: "Silence" },
  { text: "Look deep into nature, and then you will understand everything better.", author: "Albert Einstein", theme: "Understanding" },
  { text: "The journey of a thousand miles begins with one step.", author: "Lao Tzu", theme: "Beginning" },
  { text: "What we think, we become.", author: "Buddha", theme: "Mindfulness" },
];

const PhilosophySection = ({ isDarkMode }) => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => (prev <= -2200 ? 0 : prev - 1));
    }, 24);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className={`relative flex h-screen w-full flex-col justify-center overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/50/49/7c/50497c812dd3f4070cc81ed03e4e3bc5.jpg)"
              : "url(https://i.pinimg.com/736x/cb/d4/ed/cbd4edaaaaba575adaba35c9c49eb12b.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/72" : "bg-white/72"}`} />
      </div>

      <div className="relative z-10 px-4 text-center sm:px-6">
        <p
          className={`mx-auto mb-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${
            isDarkMode
              ? "border-slate-500/50 bg-slate-900/50 text-slate-200"
              : "border-emerald-300 bg-white/70 text-emerald-800"
          }`}
        >
          <FiBookOpen className="h-3.5 w-3.5" />
          Wisdom Archive
        </p>

        <h2 className={`text-4xl font-bold sm:text-5xl lg:text-6xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>
          Philosophical Reflections
        </h2>
        <p className={`mx-auto mt-4 max-w-2xl text-sm sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
          Thoughtful quotes that shape how we build community, navigate challenges, and stay grounded.
        </p>
      </div>

      <div className="relative z-10 mt-10 overflow-hidden py-4">
        <div
          className="flex gap-5"
          style={{
            transform: `translateX(${offset}px)`,
            width: "max-content",
          }}
        >
          {[...quotes, ...quotes, ...quotes].map((quote, idx) => (
            <article
              key={`${quote.author}-${idx}`}
              className={`w-[320px] rounded-2xl border p-6 sm:w-[360px] ${
                isDarkMode
                  ? "border-slate-600/40 bg-slate-900/45 text-slate-100"
                  : "border-emerald-300/40 bg-white/75 text-emerald-950"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isDarkMode ? "bg-slate-800 text-slate-200" : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  {quote.theme}
                </span>
                <FiMessageSquare className={`h-5 w-5 ${isDarkMode ? "text-slate-400" : "text-emerald-700"}`} />
              </div>

              <p className="mt-4 text-sm leading-relaxed sm:text-base">{quote.text}</p>

              <div className="mt-5 flex items-center justify-between text-xs uppercase tracking-[0.2em]">
                <span className={isDarkMode ? "text-slate-300" : "text-emerald-800"}>{quote.author}</span>
                <FiStar className={isDarkMode ? "text-emerald-300" : "text-emerald-700"} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PhilosophySection;
