import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, animate, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  CalendarCheck,
  Check,
  Sparkles,
  Users,
} from "lucide-react";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2";

const highlights = ["Candidate management", "AI insights", "Hiring automation"];

const pipeline = [
  { label: "Applied", count: 86, color: "bg-indigo-500" },
  { label: "Screening", count: 52, color: "bg-violet-500" },
  { label: "Interview", count: 32, color: "bg-sky-500" },
  { label: "Selected", count: 16, color: "bg-emerald-500" },
];
const maxCount = Math.max(...pipeline.map((p) => p.count));

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const Hero = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-indigo-50/60 via-white to-white pt-36 pb-24 lg:pt-40 lg:pb-32"
    >
      {/* Background: faded dot grid + soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(rgb(165 180 252 / 0.55) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 75%)",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 75%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-0 h-[28rem] w-[28rem] rounded-full bg-violet-200/30 blur-3xl"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-8">
        {/* Left content */}
        <motion.div
          variants={container}
          initial={reduceMotion ? "show" : "hidden"}
          animate="show"
        >
          <motion.div
            variants={item}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/90 px-4 py-2 text-sm font-medium text-indigo-700 shadow-sm backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            AI-powered recruitment platform
          </motion.div>

          <motion.h1
            variants={item}
            className="max-w-2xl text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl"
          >
            Smarter hiring starts here.
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-7 max-w-lg text-lg leading-8 text-slate-600"
          >
            Simplify your recruitment workflow with intelligent candidate
            management, AI-powered insights, and effortless hiring automation.
          </motion.p>

          <motion.div
            variants={item}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/register"
              className={`group flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-4 font-semibold text-white shadow-lg shadow-indigo-300/50 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-300/60 ${focusRing}`}
            >
              Get started
              <ArrowRight
                size={18}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <a
              href="#features"
              className={`rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 ${focusRing}`}
            >
              Explore features
            </a>
          </motion.div>

          <motion.ul
            variants={item}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600"
          >
            {highlights.map((text) => (
              <li key={text} className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <Check size={12} strokeWidth={3} />
                </span>
                {text}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        {/* Right: dashboard preview */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
          className="relative"
        >
          {/* Glow behind the card */}
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-indigo-300/40 via-violet-300/30 to-sky-200/40 blur-2xl"
          />

          <div className="relative rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xl shadow-indigo-200/50 ring-1 ring-white sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div>
                <h3 className="font-bold text-slate-900">
                  Recruitment overview
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your hiring activity at a glance
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                Sample data
              </span>
            </div>

            {/* Stats */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <StatCard
                title="Active jobs"
                value={24}
                icon={<BriefcaseBusiness size={16} />}
                tone="bg-indigo-50 text-indigo-600"
                delay={0.5}
              />
              <StatCard
                title="Candidates"
                value={186}
                icon={<Users size={16} />}
                tone="bg-violet-50 text-violet-600"
                delay={0.6}
              />
              <StatCard
                title="Interviews"
                value={12}
                icon={<CalendarCheck size={16} />}
                tone="bg-sky-50 text-sky-600"
                delay={0.7}
              />
            </div>

            {/* Pipeline */}
            <div className="mt-6">
              <h4 className="mb-4 text-sm font-semibold text-slate-800">
                Hiring pipeline
              </h4>

              <div className="space-y-3.5">
                {pipeline.map((row, i) => (
                  <PipelineRow
                    key={row.label}
                    {...row}
                    percent={(row.count / maxCount) * 100}
                    delay={0.7 + i * 0.12}
                    reduceMotion={reduceMotion}
                  />
                ))}
              </div>
            </div>

            {/* AI insight */}
            <div className="mt-6 flex gap-3 rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-300/50">
                <Bot size={20} />
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-indigo-950">
                  AI insight
                  <Sparkles size={13} className="text-violet-500" />
                </p>
                <p className="mt-1 text-xs leading-5 text-indigo-900/80">
                  Priya Sharma is a 94% match for Frontend Developer. Move her
                  to the interview stage?
                </p>
              </div>
            </div>
          </div>

          {/* Floating card */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, delay: 1.3, ease: "easeOut" }}
            className="absolute -bottom-20 -right-4 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-4 shadow-xl shadow-slate-900/10 sm:flex lg:-right-2"
          >
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <CalendarCheck size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Interview scheduled</p>
              <p className="text-sm font-bold text-slate-900">
                Tomorrow, 11:00 AM
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

/* Number that counts up once on load */
const CountUp = ({ to, delay = 0 }) => {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(reduceMotion ? to : 0);

  useEffect(() => {
    if (reduceMotion) {
      setValue(to);
      return;
    }
    const controls = animate(0, to, {
      duration: 1.1,
      delay,
      ease: "easeOut",
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [to, delay, reduceMotion]);

  return <span className="tabular-nums">{value}</span>;
};

const StatCard = ({ title, value, icon, tone, delay }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
    <div
      className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}
    >
      {icon}
    </div>
    <p className="mt-3 text-2xl font-bold text-slate-900">
      <CountUp to={value} delay={delay} />
    </p>
    <p className="mt-0.5 text-xs text-slate-500">{title}</p>
  </div>
);

const PipelineRow = ({ label, count, percent, color, delay, reduceMotion }) => (
  <div>
    <div className="mb-1.5 flex justify-between text-xs">
      <span className="font-medium text-slate-600">{label}</span>
      <span className="font-semibold tabular-nums text-slate-800">{count}</span>
    </div>

    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
      <motion.div
        initial={{ width: reduceMotion ? `${percent}%` : 0 }}
        animate={{ width: `${percent}%` }}
        transition={{
          duration: reduceMotion ? 0 : 0.9,
          delay,
          ease: "easeOut",
        }}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  </div>
);

export default Hero;
