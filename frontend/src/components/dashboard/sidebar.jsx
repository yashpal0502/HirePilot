import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Users,
  Sparkles,
  FileSpreadsheet,
  ShieldCheck,
  LogOut,
  X,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  {
    name: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Jobs",
    path: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    name: "Candidates",
    path: "/candidates",
    icon: Users,
  },
  {
    name: "AI Assistant",
    path: "/assistant",
    icon: Sparkles,
    badge: "AI",
  },
  {
    name: "CSV Import",
    path: "/import",
    icon: FileSpreadsheet,
  },
  {
    name: "HR Policies",
    path: "/policies",
    icon: ShieldCheck,
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const pill = reduceMotion
    ? { duration: 0 }
    : { type: "spring", stiffness: 500, damping: 40 };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Recruiter";

  const initials = fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[270px] flex-col
          border-r border-slate-200/80
          bg-white
          transition-transform duration-300 ease-out
          lg:sticky lg:top-0 lg:z-30
          lg:h-screen lg:translate-x-0
          ${
            isOpen
              ? "translate-x-0 shadow-2xl shadow-slate-900/20 lg:shadow-none"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Brand */}
        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 bg-gradient-to-b from-indigo-50/60 to-white px-5">
          <NavLink
            to="/dashboard"
            className={`group flex items-center gap-3 rounded-xl ${focusRing}`}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-300/50 ring-1 ring-inset ring-white/20 transition-transform duration-300 group-hover:-rotate-6">
              <BriefcaseBusiness className="h-5 w-5" />
            </div>

            <div className="leading-tight">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Hire
                <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                  Pilot
                </span>
              </h1>
              <p className="text-xs text-slate-400">Recruitment workspace</p>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className={`flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:hidden ${focusRing}`}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-medium text-slate-400">
            Workspace
          </p>

          <nav aria-label="Primary" className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/dashboard"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-200 ${focusRing} ${
                      isActive
                        ? "text-indigo-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active"
                          transition={pill}
                          className="absolute inset-0 rounded-xl bg-indigo-50 ring-1 ring-inset ring-indigo-100"
                        />
                      )}

                      <span className="relative z-10 flex items-center gap-3">
                        <Icon
                          size={19}
                          strokeWidth={isActive ? 2.2 : 1.8}
                          className={
                            isActive
                              ? "text-indigo-600"
                              : "text-slate-400 transition-colors group-hover:text-slate-700"
                          }
                        />
                        {item.name}
                      </span>

                      {item.badge && (
                        <span className="relative z-10 rounded-md bg-gradient-to-r from-indigo-500 to-violet-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm shadow-indigo-300/50">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Recruiter profile */}
        <div className="shrink-0 border-t border-slate-100 p-4">
          <div className="mb-2 flex items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white ring-2 ring-white">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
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

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
