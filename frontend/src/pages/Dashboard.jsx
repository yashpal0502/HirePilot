import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

import {
  Plus,
  Upload,
  Sparkles,
  ArrowRight,
  BriefcaseBusiness,
  Users,
} from "lucide-react";

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const Dashboard = () => {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();

  const fullName =
    user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Recruiter";

  const firstName = fullName.split(" ")[0];

  return (
    <motion.div
      variants={container}
      initial={reduceMotion ? "show" : "hidden"}
      animate="show"
      className="mx-auto max-w-7xl space-y-10"
    >
      {/* Welcome section */}
      <motion.section
        variants={item}
        className="relative overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-white via-indigo-50/60 to-violet-50 p-6 shadow-sm shadow-indigo-100/50 sm:p-8 lg:p-12"
      >
        {/* Background: faded dot grid + glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(rgb(165 180 252 / 0.6) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 100% at 100% 0%, black, transparent 75%)",
            maskImage:
              "radial-gradient(ellipse 60% 100% at 100% 0%, black, transparent 75%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-1/4 h-64 w-64 rounded-full bg-violet-300/20 blur-3xl"
        />

        <div className="relative z-10">
          <p className="mb-4 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Sparkles size={15} />
            Your recruitment workspace
          </p>

          <h1 className="max-w-3xl text-balance text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {getGreeting()}, {firstName}!
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Welcome back to HirePilot. Manage your job openings, track
            candidates, and simplify your hiring workflow with AI-powered
            recruitment insights.
          </p>

          {/* Quick actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/jobs"
              className={`inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-300/50 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-300/60 ${focusRing}`}
            >
              <Plus size={17} />
              Create New Job
            </Link>

            <Link
              to="/import"
              className={`inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 ${focusRing}`}
            >
              <Upload size={17} />
              Import Candidates
            </Link>

            <Link
              to="/assistant"
              className={`group inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/80 px-5 py-3 text-sm font-semibold text-indigo-700 transition-all hover:-translate-y-0.5 hover:bg-indigo-100 ${focusRing}`}
            >
              <Sparkles size={17} />
              Ask AI Assistant
              <ArrowRight
                size={15}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Quick overview heading */}
      <motion.section variants={item}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Recruitment Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A quick look at your recruitment workspace.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            All activity
          </span>
        </div>

        {/* Placeholder for upcoming statistics */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-100">
              <BriefcaseBusiness size={24} strokeWidth={1.8} />
            </div>

            <div>
              <p className="font-semibold text-slate-900">Job Openings</p>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Manage and monitor your open positions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 ring-1 ring-inset ring-violet-100">
              <Users size={24} strokeWidth={1.8} />
            </div>

            <div>
              <p className="font-semibold text-slate-900">
                Candidate Management
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Track applicants throughout the hiring process
              </p>
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  );
};

export default Dashboard;
