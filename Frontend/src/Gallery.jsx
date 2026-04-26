import React, { useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiDownload } from "react-icons/fi";
import Navigation from "./Navigation";
import { galleryItems } from "./galleryItems.js";
import { recordActivity } from "./api/auth";
import { useAuth } from "./context/AuthContext";
import { useSiteSettings } from "./context/SiteSettingsContext";
import { useActivityTracker } from "./hooks/useActivityTracker";

const itemsPerPage = 20;
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Gallery = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const { isDarkMode } = useSiteSettings();
  const { isAuthenticated } = useAuth();
  useActivityTracker({
    action: "GALLERY_PAGE_VIEW",
    details: "Visited gallery page.",
    route: "/gallery",
  });

  const categories = ["All", "Anime", "Manhwa", "Games", "Manga"];

  const filteredItems = useMemo(
    () => (activeCategory === "All" ? galleryItems : galleryItems.filter((item) => item.category === activeCategory)),
    [activeCategory]
  );

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setCurrentPage(1);
  };

  const handleDownload = (imageUrl, name) => {
    if (!imageUrl) return;

    if (isAuthenticated) {
      recordActivity({
        action: "GALLERY_IMAGE_DOWNLOAD",
        details: `Downloaded image: ${name}.`,
        route: "/gallery",
      }).catch(() => {});
    }

    const downloadUrl = `${API_BASE}/download-image?url=${encodeURIComponent(imageUrl)}&name=${encodeURIComponent(name)}`;
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.setAttribute("download", `${name}.jpg`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className={`relative min-h-screen ${isDarkMode ? "bg-slate-950" : "bg-emerald-50"}`}>
      <div className="absolute inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: isDarkMode
              ? "url(https://i.pinimg.com/736x/2e/23/6c/2e236c609868f726e19ce14a95598fe0.jpg)"
              : "url(https://i.pinimg.com/736x/60/b8/0d/60b80d40332d008f569beea1eefab918.jpg)",
          }}
        />
        <div className={`absolute inset-0 ${isDarkMode ? "bg-slate-950/72" : "bg-white/70"}`} />
      </div>

      <Navigation isDarkMode={isDarkMode} />

      <main className="px-4 pb-16 pt-24 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <header className="text-center">
            <h1 className={`text-4xl font-bold sm:text-5xl lg:text-6xl ${isDarkMode ? "text-slate-50" : "text-emerald-950"}`}>Gallery</h1>
            <p className={`mx-auto mt-3 max-w-xl text-sm sm:text-base ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>
              Browse and download character art collections curated by category.
            </p>
          </header>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
                  activeCategory === category
                    ? isDarkMode
                      ? "bg-emerald-400 text-slate-950"
                      : "bg-emerald-700 text-white"
                    : isDarkMode
                      ? "bg-slate-900/60 text-slate-200"
                      : "bg-white/85 text-emerald-900"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {currentItems.map((item) => (
              <article
                key={item.id}
                className={`group overflow-hidden rounded-2xl border ${isDarkMode ? "border-slate-600/35 bg-slate-900/45" : "border-emerald-300/45 bg-white/80"}`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className={`flex h-full w-full items-center justify-center text-xs uppercase tracking-[0.15em] ${isDarkMode ? "bg-slate-800 text-slate-300" : "bg-emerald-100 text-emerald-800"}`}>
                      Image Pending
                    </div>
                  )}

                  <button
                    onClick={() => handleDownload(item.image, item.name)}
                    disabled={!item.image}
                    className="absolute right-3 top-3 rounded-full bg-black/55 p-2 text-white disabled:opacity-50"
                    aria-label={`Download ${item.name}`}
                  >
                    <FiDownload className="h-4 w-4" />
                  </button>
                </div>

                <div className="p-4">
                  <h3 className={`text-sm font-semibold ${isDarkMode ? "text-slate-100" : "text-emerald-950"}`}>{item.name}</h3>
                  <p className={`mt-1 text-xs ${isDarkMode ? "text-slate-300" : "text-emerald-900"}`}>{item.from}</p>
                  <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${isDarkMode ? "bg-slate-800 text-slate-200" : "bg-emerald-100 text-emerald-900"}`}>
                    {item.category}
                  </span>
                </div>
              </article>
            ))}
          </section>

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`rounded-lg p-2 ${currentPage === 1 ? "opacity-50" : ""} ${isDarkMode ? "bg-slate-900 text-slate-200" : "bg-white text-emerald-900"}`}
              >
                <FiChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                    page === currentPage
                      ? isDarkMode
                        ? "bg-emerald-400 text-slate-950"
                        : "bg-emerald-700 text-white"
                      : isDarkMode
                        ? "bg-slate-900 text-slate-200"
                        : "bg-white text-emerald-900"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`rounded-lg p-2 ${currentPage === totalPages ? "opacity-50" : ""} ${isDarkMode ? "bg-slate-900 text-slate-200" : "bg-white text-emerald-900"}`}
              >
                <FiChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Gallery;
