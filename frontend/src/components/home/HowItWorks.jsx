import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserPlus,
  BriefcaseBusiness,
  Sparkles,
  Workflow,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Set Up Your Workspace",
    description:
      "Create your recruiter account and access a centralized workspace designed to simplify your hiring activities.",
    icon: UserPlus,
    color: "from-indigo-500 to-blue-600",
    iconBg: "bg-indigo-50 text-indigo-600",
    points: ["Create your account", "Set up your workspace"],
  },
  {
    number: "02",
    title: "Add Jobs & Candidates",
    description:
      "Create job openings and bring your candidate records together through organized management and CSV imports.",
    icon: BriefcaseBusiness,
    color: "from-violet-500 to-purple-600",
    iconBg: "bg-violet-50 text-violet-600",
    points: ["Create job openings", "Import candidate records"],
  },
  {
    number: "03",
    title: "Get AI-Powered Insights",
    description:
      "Use the AI assistant to ask questions about candidates, hiring activities, and your uploaded HR policy documents.",
    icon: Sparkles,
    color: "from-sky-500 to-cyan-600",
    iconBg: "bg-sky-50 text-sky-600",
    points: ["Ask natural-language questions", "Get contextual answers"],
  },
  {
    number: "04",
    title: "Manage Your Hiring",
    description:
      "Keep track of candidate progress, monitor hiring stages, and manage recruitment activities from one place.",
    icon: Workflow,
    color: "from-emerald-500 to-teal-600",
    iconBg: "bg-emerald-50 text-emerald-600",
    points: ["Track hiring stages", "Organize recruitment activities"],
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 25,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut",
    },
  },
};

const HowItWorks = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-t border-slate-100 bg-white py-24 lg:py-32"
    >
      {/* Background decorations */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-violet-100/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        {/* Section Heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-4 py-2 text-sm font-semibold text-indigo-700">
            <Sparkles size={16} />
            Simple workflow
          </div>

          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Recruitment made simple,
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              every step of the way.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Get started with a straightforward workflow that brings your
            recruitment activities, candidate data, and AI-powered assistance
            together.
          </p>
        </motion.div>

        {/* Steps */}
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4"
        >
          {/* Desktop connecting line */}
          <div
            aria-hidden="true"
            className="absolute left-[12%] right-[12%] top-8 hidden h-px bg-gradient-to-r from-indigo-200 via-violet-200 to-emerald-200 lg:block"
          />

          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.article
                key={step.number}
                variants={cardVariants}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                className="group relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:border-indigo-200 hover:shadow-xl sm:p-7"
              >
                {/* Step indicator */}
                <div className="relative z-10 mb-8 flex items-center justify-between">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${step.color} text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon size={27} strokeWidth={1.8} />
                  </div>

                  <span className="text-3xl font-extrabold tracking-tight text-slate-100 transition-colors group-hover:text-indigo-100">
                    {step.number}
                  </span>
                </div>

                {/* Step content */}
                <h3 className="text-xl font-bold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-4 min-h-28 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>

                {/* Step points */}
                <ul className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-slate-600"
                    >
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-indigo-500"
                      />
                      {point}
                    </li>
                  ))}
                </ul>

                {/* Bottom arrow */}
                <div className="mt-7 flex items-center justify-end">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-400 transition-all duration-300 group-hover:border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white">
                    <ArrowRight size={17} />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        {/* Bottom message */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 text-center"
        >
          <p className="text-sm font-medium text-slate-500">
            Everything you need to organize your recruitment workflow,
            <span className="font-semibold text-indigo-600">
              {" "}
              all in one place.
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;
