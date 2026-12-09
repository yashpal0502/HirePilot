import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, CheckCircle2, Zap, Users } from "lucide-react";

const benefits = [
  "Organized candidate management",
  "AI-powered recruitment insights",
  "Simplified hiring workflows",
];

const CTA = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white px-6 py-24 lg:px-8 lg:py-32"
    >
      <div className="relative mx-auto max-w-7xl">
        {/* Main CTA Card */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 px-7 py-16 shadow-2xl shadow-indigo-300/30 sm:px-12 lg:px-20 lg:py-20">
          {/* Background decorations */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-violet-400/20 blur-3xl"
          />

          <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
            {/* Left Content */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.65 }}
            >
              {/* Badge */}
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-indigo-50 backdrop-blur">
                <Sparkles size={16} />
                Your smarter hiring journey starts here
              </div>

              {/* Heading */}
              <h2 className="max-w-2xl text-balance text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Ready to make
                <span className="block text-indigo-200">hiring smarter?</span>
              </h2>

              {/* Description */}
              <p className="mt-6 max-w-xl text-lg leading-8 text-indigo-100/90">
                Bring your recruitment workflow together with intelligent
                candidate management, organized hiring pipelines, and AI-powered
                assistance.
              </p>

              {/* Benefits */}
              <ul className="mt-8 space-y-3">
                {benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className="flex items-center gap-3 text-sm font-medium text-indigo-50"
                  >
                    <CheckCircle2
                      size={18}
                      className="shrink-0 text-indigo-200"
                    />
                    {benefit}
                  </li>
                ))}
              </ul>

              {/* CTA Buttons */}
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  to="/register"
                  className="group flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-semibold text-indigo-700 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-indigo-50 hover:shadow-xl"
                >
                  Get started
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  to="/login"
                  className="rounded-xl border border-white/25 bg-white/10 px-7 py-4 font-semibold text-white backdrop-blur transition-all duration-300 hover:bg-white/20"
                >
                  Log in
                </Link>
              </div>
            </motion.div>

            {/* Right Visual */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="relative mx-auto w-full max-w-sm"
            >
              {/* Main visual card */}
              <div className="rounded-3xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-indigo-100">
                      HirePilot workspace
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-white">
                      Everything in sync.
                    </h3>
                  </div>

                  <div className="rounded-xl bg-white/15 p-3 text-white">
                    <Zap size={23} />
                  </div>
                </div>

                {/* Workspace stats */}
                <div className="mt-7 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <Users size={20} className="text-indigo-200" />
                    <p className="mt-3 text-2xl font-bold text-white">186</p>
                    <p className="text-xs text-indigo-100">Candidates</p>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <Sparkles size={20} className="text-violet-200" />
                    <p className="mt-3 text-2xl font-bold text-white">AI</p>
                    <p className="text-xs text-indigo-100">
                      Recruitment assistant
                    </p>
                  </div>
                </div>

                {/* Workflow status */}
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/10 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">
                      Recruitment workflow
                    </p>
                    <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-medium text-emerald-100">
                      Organized
                    </span>
                  </div>

                  <div className="mt-4 flex gap-1.5">
                    <div className="h-2 flex-1 rounded-full bg-indigo-200" />
                    <div className="h-2 flex-1 rounded-full bg-violet-300" />
                    <div className="h-2 flex-1 rounded-full bg-sky-300" />
                    <div className="h-2 flex-1 rounded-full bg-emerald-300" />
                  </div>

                  <div className="mt-3 flex justify-between text-[10px] text-indigo-100">
                    <span>Applied</span>
                    <span>Screening</span>
                    <span>Interview</span>
                    <span>Selected</span>
                  </div>
                </div>
              </div>

              {/* Floating badge */}
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute -right-3 -top-5 hidden rounded-xl border border-white/20 bg-white px-4 py-3 shadow-xl sm:block"
              >
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Simplified hiring
                    </p>
                    <p className="text-[10px] text-slate-500">
                      One organized workspace
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
