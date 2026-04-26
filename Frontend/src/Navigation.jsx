import React, { useState } from "react";
import { Link } from "react-router-dom";
import { HiBars3BottomRight, HiOutlineSparkles, HiOutlineUserCircle, HiXMark } from "react-icons/hi2";
import { useAuth } from "./context/AuthContext";

const navItems = [
  { label: "Home", to: "/" },
  { label: "Gallery", to: "/gallery" },
  { label: "Community", to: "/" },
  { label: "Events", to: "/" },
];

const Navigation = ({ isDarkMode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const baseText = isDarkMode ? "text-slate-100" : "text-emerald-950";
  const subduedText = isDarkMode ? "text-slate-300" : "text-emerald-800";

  return (
    <header className="fixed left-0 right-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <nav
        className={`mx-auto flex h-16 w-full max-w-7xl items-center justify-between rounded-2xl border px-4 shadow-xl backdrop-blur-xl sm:px-6 ${
          isDarkMode
            ? "border-slate-700/40 bg-slate-900/70"
            : "border-emerald-300/50 bg-white/80"
        }`}
      >
        <Link to="/" className={`group flex items-center gap-2 ${baseText}`}>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
              isDarkMode ? "bg-emerald-500/20" : "bg-emerald-100"
            }`}
          >
            <HiOutlineSparkles className="h-4 w-4" />
          </span>
          <span className="text-lg font-semibold tracking-wide">Moons</span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} to={item.to} className={`${subduedText} text-sm font-medium transition hover:opacity-80`}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden lg:block">
          {isAuthenticated ? (
            <Link
              to="/profile"
              className={`inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border transition ${
                isDarkMode ? "border-slate-600 bg-slate-800/80" : "border-emerald-300 bg-white"
              }`}
              aria-label="Open profile"
              title={user?.fullName || "Open profile"}
            >
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.fullName || "User profile"} className="h-full w-full object-cover" />
              ) : (
                <HiOutlineUserCircle className={`h-7 w-7 ${isDarkMode ? "text-slate-100" : "text-emerald-900"}`} />
              )}
            </Link>
          ) : (
            <Link
              to="/auth"
              className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                isDarkMode
                  ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                  : "bg-emerald-700 text-white hover:bg-emerald-800"
              }`}
            >
              Login / Sign Up
            </Link>
          )}
        </div>

        <button onClick={() => setIsMenuOpen((prev) => !prev)} className={`lg:hidden ${baseText}`} aria-label="Toggle menu">
          {isMenuOpen ? <HiXMark className="h-7 w-7" /> : <HiBars3BottomRight className="h-7 w-7" />}
        </button>
      </nav>

      {isMenuOpen && (
        <div
          className={`mx-auto mt-3 max-w-7xl rounded-2xl border p-4 backdrop-blur-xl lg:hidden ${
            isDarkMode ? "border-slate-700/40 bg-slate-900/85" : "border-emerald-300/50 bg-white/90"
          }`}
        >
          <div className="space-y-3">
            {navItems.map((item) => (
              <Link key={item.label} to={item.to} onClick={() => setIsMenuOpen(false)} className={`block ${subduedText}`}>
                {item.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className={`mt-2 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
                  isDarkMode ? "bg-slate-800 text-slate-100" : "bg-emerald-100 text-emerald-900"
                }`}
              >
                <HiOutlineUserCircle className="h-5 w-5" />
                Profile
              </Link>
            ) : (
              <Link
                to="/auth"
                onClick={() => setIsMenuOpen(false)}
                className={`mt-2 block rounded-xl px-4 py-2 text-center text-sm font-semibold ${
                  isDarkMode ? "bg-emerald-500 text-slate-950" : "bg-emerald-700 text-white"
                }`}
              >
                Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navigation;
