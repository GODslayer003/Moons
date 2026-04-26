import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FaRegStar, FaStar } from "react-icons/fa6";
import { FiArrowLeft, FiBookOpen, FiChevronLeft, FiChevronRight, FiExternalLink, FiFilter, FiX } from "react-icons/fi";
import Navigation from "./Navigation";
import { recordActivity } from "./api/auth";
import { useAuth } from "./context/AuthContext";
import { useSiteSettings } from "./context/SiteSettingsContext";
import { useActivityTracker } from "./hooks/useActivityTracker";
import { theBattleBeginsChapters, totalTheBattleBeginsChapters } from "./theBattleBeginsData";

const ITEMS_PER_PAGE = 10;

const STORAGE_KEYS = {
  activeFilter: "tbb-active-filter",
  activePage: "tbb-active-page",
  listPage: "tbb-list-page",
  lastOpenedChapter: "tbb-last-opened-chapter",
  ratings: "tbb-ratings",
};

const readStoredString = (key, fallbackValue) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallbackValue;
    return value;
  } catch (_error) {
    return fallbackValue;
  }
};

const readStoredNumber = (key, fallbackValue) => {
  try {
    const value = localStorage.getItem(key);
    if (value === null) return fallbackValue;
    const parsedValue = Number.parseInt(value, 10);
    if (Number.isNaN(parsedValue)) return fallbackValue;
    return parsedValue;
  } catch (_error) {
    return fallbackValue;
  }
};

const readStoredRatings = () => {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEYS.ratings);
    if (!rawValue) return {};

    const parsed = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== "object") return {};

    return Object.entries(parsed).reduce((accumulator, [chapterKey, ratingValue]) => {
      const chapterNumber = Number.parseInt(chapterKey, 10);
      const rating = Number.parseInt(String(ratingValue), 10);

      if (!Number.isNaN(chapterNumber) && chapterNumber > 0 && rating >= 1 && rating <= 5) {
        accumulator[chapterNumber] = rating;
      }

      return accumulator;
    }, {});
  } catch (_error) {
    return {};
  }
};

const persistValue = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch (_error) {
    // Ignore storage write errors.
  }
};

const persistRatings = (ratingsByChapter) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ratings, JSON.stringify(ratingsByChapter));
  } catch (_error) {
    // Ignore storage write errors.
  }
};

const StarRating = ({ rating, onRate, isDarkMode }) => (
  <div className="flex items-center gap-1">
    {Array.from({ length: 5 }, (_, index) => {
      const starValue = index + 1;
      const isActive = starValue <= rating;
      const StarIcon = isActive ? FaStar : FaRegStar;

      return (
        <button
          key={starValue}
          type="button"
          onClick={() => onRate(starValue)}
          className={`rounded-md p-1 transition ${isActive ? "text-amber-400" : isDarkMode ? "text-slate-500 hover:text-slate-300" : "text-emerald-400 hover:text-emerald-700"}`}
          aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
          aria-pressed={isActive}
        >
          <StarIcon className="h-4 w-4" />
        </button>
      );
    })}
  </div>
);

const TheBattleBeginsPage = () => {
  const storedFilter = readStoredString(STORAGE_KEYS.activeFilter, "all");
  const storedListPage = Math.max(1, readStoredNumber(STORAGE_KEYS.listPage, 1));
  const storedActivePage = Math.max(1, readStoredNumber(STORAGE_KEYS.activePage, storedListPage));
  const storedLastChapter = readStoredNumber(STORAGE_KEYS.lastOpenedChapter, 0);

  const [chapterFilter, setChapterFilter] = useState(storedFilter);
  const [currentPage, setCurrentPage] = useState(storedFilter === "all" ? storedListPage : storedActivePage);
  const [ratingsByChapter, setRatingsByChapter] = useState(() => readStoredRatings());
  const [activeChapter, setActiveChapter] = useState(null);
  const [pdfLoadFailed, setPdfLoadFailed] = useState(false);
  const [lastOpenedChapter, setLastOpenedChapter] = useState(storedLastChapter > 0 ? storedLastChapter : null);

  const { isDarkMode } = useSiteSettings();
  const { isAuthenticated } = useAuth();

  useActivityTracker({
    action: "TBB_LIBRARY_VIEW",
    details: "Visited The Battle Begins chapter library.",
    route: "/channels/tbb/chapters",
  });

  const filteredChapters = useMemo(() => {
    if (chapterFilter === "all") return theBattleBeginsChapters;

    const chapterNumber = Number.parseInt(chapterFilter, 10);
    if (Number.isNaN(chapterNumber)) return theBattleBeginsChapters;

    return theBattleBeginsChapters.filter((chapter) => chapter.number === chapterNumber);
  }, [chapterFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredChapters.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (currentPage <= totalPages) return;
    setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const visibleChapters = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredChapters.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [currentPage, filteredChapters]);

  useEffect(() => {
    persistValue(STORAGE_KEYS.activeFilter, chapterFilter);
  }, [chapterFilter]);

  useEffect(() => {
    persistValue(STORAGE_KEYS.activePage, String(currentPage));
    if (chapterFilter === "all") {
      persistValue(STORAGE_KEYS.listPage, String(currentPage));
    }
  }, [chapterFilter, currentPage]);

  useEffect(() => {
    persistRatings(ratingsByChapter);
  }, [ratingsByChapter]);

  useEffect(() => {
    if (!lastOpenedChapter) return;
    persistValue(STORAGE_KEYS.lastOpenedChapter, String(lastOpenedChapter));
  }, [lastOpenedChapter]);

  useEffect(() => {
    if (!activeChapter) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setActiveChapter(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [activeChapter]);

  const recordOptionalActivity = (action, details) => {
    if (!isAuthenticated) return;
    recordActivity({ action, details, route: "/channels/tbb/chapters" }).catch(() => {});
  };

  const openChapter = (chapter) => {
    setActiveChapter(chapter);
    setPdfLoadFailed(false);
    setLastOpenedChapter(chapter.number);
    recordOptionalActivity("TBB_CHAPTER_OPEN", `Opened chapter ${chapter.number}.`);
  };

  const closeModal = () => {
    setActiveChapter(null);
    setPdfLoadFailed(false);
  };

  const handleRating = (chapterNumber, ratingValue) => {
    setRatingsByChapter((previousRatings) => ({
      ...previousRatings,
      [chapterNumber]: ratingValue,
    }));
    recordOptionalActivity("TBB_CHAPTER_RATED", `Rated chapter ${chapterNumber}: ${ratingValue}/5.`);
  };

  const handleFilterChange = (event) => {
    const nextFilter = event.target.value;
    setChapterFilter(nextFilter);

    if (nextFilter === "all") {
      const savedListPage = Math.max(1, readStoredNumber(STORAGE_KEYS.listPage, 1));
      setCurrentPage(savedListPage);
      return;
    }

    setCurrentPage(1);
  };

  const lastOpenedChapterDetails = lastOpenedChapter
    ? theBattleBeginsChapters.find((chapter) => chapter.number === lastOpenedChapter)
    : null;
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className={`relative min-h-screen ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/8a/25/71/8a2571ef11f731f324cf603b6a58f294.jpg)"
              : "url(https://i.pinimg.com/736x/42/ba/51/42ba51c3a77f58bbaf413f2f83bd2595.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/80" : "bg-white/76"}`} />
      </div>

      <Navigation isDarkMode={isDarkMode} />

      <main className="px-4 pb-14 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/"
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                isDarkMode ? "border-slate-500/40 bg-slate-900/60 text-slate-100" : "border-emerald-400/45 bg-white/90 text-emerald-900"
              }`}
            >
              <FiArrowLeft className="h-4 w-4" />
              Back To Home
            </Link>

            {lastOpenedChapterDetails && (
              <button
                type="button"
                onClick={() => openChapter(lastOpenedChapterDetails)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                  isDarkMode ? "bg-emerald-400 text-slate-950" : "bg-emerald-700 text-white"
                }`}
              >
                Continue Chapter {lastOpenedChapterDetails.number}
              </button>
            )}
          </div>

          <header className="mt-6 rounded-3xl border border-slate-600/30 bg-slate-900/45 p-6 text-slate-100 backdrop-blur-xl sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl bg-slate-800/90 p-2">
                <FiBookOpen className="h-5 w-5 text-emerald-300" />
              </span>
              <p className="rounded-full bg-slate-800/80 px-3 py-1 text-xs uppercase tracking-[0.16em] text-slate-300">Novel Channel</p>
            </div>

            <h1 className="mt-4 text-3xl font-bold sm:text-4xl">The Battle Begins</h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Read chapter PDFs directly in a modal, rate each chapter, and continue from where you last left off. This library is dynamic and paginated at
              10 chapters per page.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-600/35 bg-slate-900/65 p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Total Chapters</p>
                <p className="mt-1 text-2xl font-semibold text-emerald-300">{totalTheBattleBeginsChapters}</p>
              </div>
              <div className="rounded-2xl border border-slate-600/35 bg-slate-900/65 p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Current Page</p>
                <p className="mt-1 text-2xl font-semibold text-emerald-300">{currentPage}</p>
              </div>
              <div className="rounded-2xl border border-slate-600/35 bg-slate-900/65 p-4">
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">Visible Chapters</p>
                <p className="mt-1 text-2xl font-semibold text-emerald-300">{visibleChapters.length}</p>
              </div>
            </div>
          </header>

          <section className="mt-6 rounded-3xl border border-slate-600/30 bg-slate-900/45 p-5 backdrop-blur-xl sm:p-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 text-sm text-slate-100">
                <FiFilter className="h-4 w-4 text-emerald-300" />
                Chapter Number Filter
              </div>

              <select
                value={chapterFilter}
                onChange={handleFilterChange}
                className="rounded-xl border border-slate-500/50 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-emerald-300"
              >
                <option value="all">All Chapters</option>
                {theBattleBeginsChapters.map((chapter) => (
                  <option key={chapter.id} value={String(chapter.number)}>
                    Chapter {chapter.number}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {visibleChapters.map((chapter) => {
                const chapterRating = ratingsByChapter[chapter.number] || 0;

                return (
                  <article
                    key={chapter.id}
                    className={`rounded-2xl border p-4 transition ${
                      isDarkMode
                        ? "border-slate-600/35 bg-slate-900/65 hover:border-emerald-300/70"
                        : "border-emerald-300/45 bg-white/90 hover:border-emerald-500"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${isDarkMode ? "bg-slate-800 text-slate-200" : "bg-emerald-100 text-emerald-900"}`}>
                        Chapter {chapter.number}
                      </span>
                      {lastOpenedChapter === chapter.number && (
                        <span className="rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-950">
                          Last Opened
                        </span>
                      )}
                    </div>

                    <h2 className={`mt-3 text-lg font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{chapter.title}</h2>

                    <div className="mt-3 flex items-center gap-2">
                      <StarRating rating={chapterRating} onRate={(ratingValue) => handleRating(chapter.number, ratingValue)} isDarkMode={isDarkMode} />
                      <span className={`text-xs ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{chapterRating ? `${chapterRating}/5` : "Not rated yet"}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openChapter(chapter)}
                      className={`mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                        isDarkMode ? "bg-emerald-400 text-slate-950 hover:bg-emerald-300" : "bg-emerald-700 text-white hover:bg-emerald-800"
                      }`}
                    >
                      Open PDF
                      <FiExternalLink className="h-4 w-4" />
                    </button>
                  </article>
                );
              })}
            </div>

            {pageNumbers.length > 1 && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((previousPage) => Math.max(1, previousPage - 1))}
                  disabled={currentPage === 1}
                  className={`rounded-xl p-2 ${currentPage === 1 ? "cursor-not-allowed opacity-45" : ""} ${
                    isDarkMode ? "bg-slate-900 text-slate-100" : "bg-white text-emerald-900"
                  }`}
                  aria-label="Previous page"
                >
                  <FiChevronLeft className="h-4 w-4" />
                </button>

                {pageNumbers.map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                      pageNumber === currentPage
                        ? isDarkMode
                          ? "bg-emerald-400 text-slate-950"
                          : "bg-emerald-700 text-white"
                        : isDarkMode
                          ? "bg-slate-900 text-slate-100"
                          : "bg-white text-emerald-900"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => setCurrentPage((previousPage) => Math.min(totalPages, previousPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`rounded-xl p-2 ${currentPage === totalPages ? "cursor-not-allowed opacity-45" : ""} ${
                    isDarkMode ? "bg-slate-900 text-slate-100" : "bg-white text-emerald-900"
                  }`}
                  aria-label="Next page"
                >
                  <FiChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {activeChapter && (
        <div className="fixed inset-0 z-[80]">
          <button type="button" onClick={closeModal} className="absolute inset-0 cursor-default bg-slate-950/86" aria-label="Close chapter modal" />

          <div className="relative z-10 mx-auto mt-8 w-[min(1100px,94vw)] rounded-3xl border border-slate-600/40 bg-slate-900 p-5 text-slate-100 shadow-2xl sm:mt-12 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.14em] text-slate-400">The Battle Begins</p>
                <h3 className="mt-1 text-2xl font-semibold">
                  Chapter {activeChapter.number}: {activeChapter.title}
                </h3>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-slate-300">Your Rating</span>
                  <StarRating
                    rating={ratingsByChapter[activeChapter.number] || 0}
                    onRate={(ratingValue) => handleRating(activeChapter.number, ratingValue)}
                    isDarkMode
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="inline-flex items-center gap-2 rounded-full border border-slate-500/50 bg-slate-800 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-100"
              >
                <FiX className="h-4 w-4" />
                Close
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-700/60 bg-slate-950/70 p-2 sm:p-3">
              <iframe
                title={`Chapter ${activeChapter.number} PDF`}
                src={`${activeChapter.pdfUrl}#toolbar=1&navpanes=0&view=FitH`}
                className="h-[60vh] w-full rounded-xl border border-slate-700 bg-slate-950"
                onError={() => setPdfLoadFailed(true)}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <a
                href={activeChapter.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200"
              >
                Open PDF in new tab
                <FiExternalLink className="h-3.5 w-3.5" />
              </a>
              <span>If the PDF is missing, upload it as `/public/pdfs/the-battle-begins/chapter-001.pdf` ... `chapter-081.pdf`.</span>
            </div>

            {pdfLoadFailed && (
              <p className="mt-2 rounded-xl border border-amber-400/35 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                PDF could not be loaded in the modal. Use "Open PDF in new tab" and verify the chapter file exists.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TheBattleBeginsPage;
