import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
  Settings,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const pageTitles = {
  "/dashboard": "Overview",
  "/jobs": "Jobs",
  "/candidates": "Candidates",
  "/assistant": "AI Assistant",
  "/import": "CSV Import",
  "/policies": "HR Policies",
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const DashboardTopbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [profileOpen, setProfileOpen] = useState(false);

  const currentPage = pageTitles[location.pathname] || "Workspace";

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Recruiter";

  const initials = fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const hidden = {
    opacity: 0,
    y: reduceMotion ? 0 : -6,
    scale: reduceMotion ? 1 : 0.97,
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/80 px-5 backdrop-blur-xl sm:px-7 lg:px-9">
      {/* Left section */}
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        {/* Mobile menu */}
        <button
          onClick={onMenuClick}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden ${focusRing}`}
          aria-label="Open sidebar"
        >
          <Menu size={21} />
        </button>

        {/* Page title */}
        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-400"
          >
            <span>Workspace</span>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span className="font-medium text-indigo-600">{currentPage}</span>
          </nav>

          <h1 className="mt-0.5 truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {currentPage}
          </h1>
        </div>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Search */}
        <div className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 transition-all focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100/70 md:flex">
          <Search size={17} className="shrink-0 text-slate-400" />

          <input
            type="text"
            placeholder="Search…"
            aria-label="Search"
            className="w-36 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400 lg:w-56"
          />

          <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-slate-400 shadow-sm lg:inline-block">
            /
          </kbd>
        </div>

        {/* Notifications */}
        <button
          className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 ${focusRing}`}
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />

          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        {/* Divider */}
        <div className="hidden h-8 w-px bg-slate-200 sm:block" />

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className={`flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-slate-100/80 ${
              profileOpen ? "bg-slate-100/80" : ""
            } ${focusRing}`}
            aria-expanded={profileOpen}
            aria-label="Open profile menu"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-semibold text-white shadow-sm shadow-indigo-300/50 ring-2 ring-white">
              {initials}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-28 truncate text-sm font-semibold leading-tight text-slate-800">
                {fullName}
              </p>
              <p className="text-[11px] text-slate-400">Recruiter</p>
            </div>

            <ChevronDown
              size={15}
              className={`hidden text-slate-400 transition-transform duration-200 sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={hidden}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={hidden}
                transition={{
                  duration: reduceMotion ? 0 : 0.15,
                  ease: "easeOut",
                }}
                className="absolute right-0 top-full z-50 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-900/10"
              >
                <div className="flex items-center gap-3 rounded-xl bg-slate-50/80 px-3 py-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white ring-2 ring-white">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {fullName}
                    </p>
                    <p
                      className="truncate text-xs text-slate-500"
                      title={user?.email}
                    >
                      {user?.email}
                    </p>
                  </div>
                </div>

                <div className="mt-2 space-y-0.5">
                  <button
                    onClick={() => setProfileOpen(false)}
                    className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <UserRound
                      size={17}
                      className="text-slate-400 transition-colors group-hover:text-indigo-600"
                    />
                    My Profile
                  </button>

                  <button
                    onClick={() => setProfileOpen(false)}
                    className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <Settings
                      size={17}
                      className="text-slate-400 transition-colors group-hover:text-indigo-600"
                    />
                    Settings
                  </button>
                </div>

                <div className="my-1.5 border-t border-slate-100" />

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <LogOut size={17} />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default DashboardTopbar;
