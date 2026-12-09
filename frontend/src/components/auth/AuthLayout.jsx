import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BriefcaseBusiness, Sparkles, Users, Bot } from "lucide-react";
import { Link } from "react-router-dom";

const AuthLayout = ({ children, title, subtitle }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Left Branding Section */}
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        {/* Background decorations */}
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl" />

        {/* Logo */}
        <Link to="/" className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <BriefcaseBusiness size={23} />
          </div>

          <span className="text-2xl font-bold">HirePilot</span>
        </Link>

        {/* Main content */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative max-w-lg pt-2"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-indigo-100">
            <Sparkles size={16} />
            Intelligent recruitment platform
          </div>

          <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
            Make every
            <span className="block text-indigo-200">
              hiring decision smarter.
            </span>
          </h1>

          <p className="mt-7 text-lg leading-8 text-indigo-100/90">
            Manage candidates, organize hiring pipelines, and get AI-powered
            recruitment insights from one intelligent workspace.
          </p>

          {/* Mini feature cards */}
          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
              <Users size={23} className="text-indigo-200" />
              <p className="mt-4 font-semibold">Candidate Management</p>
              <p className="mt-1 text-xs text-indigo-100/80">
                Keep hiring organized.
              </p>
            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
              <Bot size={23} className="text-violet-200" />
              <p className="mt-4 font-semibold">AI Assistant</p>
              <p className="mt-1 text-xs text-indigo-100/80">
                Get intelligent insights.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <p className="relative text-sm text-indigo-100/70 pt-1">
          Intelligent Recruitment. Simplified Hiring.
        </p>
      </section>

      {/* Right Form Section */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <Link
            to="/"
            className="mb-10 flex items-center justify-center gap-2 lg:hidden"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <BriefcaseBusiness size={21} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              Hire<span className="text-indigo-600">Pilot</span>
            </span>
          </Link>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {title}
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">{subtitle}</p>
          </div>

          {children}
        </motion.div>
      </section>
    </div>
  );
};

export default AuthLayout;
