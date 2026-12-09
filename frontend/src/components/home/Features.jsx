import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BriefcaseBusiness,
  Users,
  Bot,
  FileSpreadsheet,
  FileText,
  Search,
  Check,
  SparklesIcon,
} from "lucide-react";

/* ---------------------------------- Data ---------------------------------- */

const jobs = [
  { title: "Frontend Developer", applicants: 18, open: true },
  { title: "Product Designer", applicants: 9, open: true },
  { title: "Data Analyst", applicants: 24, open: false },
];

const stages = ["All", "Screening", "Interview", "Selected"];

const candidates = [
  { name: "Priya Sharma", role: "Frontend Developer", initials: "PS" },
  { name: "Mei Tanaka", role: "Data Analyst", initials: "MT" },
];

const csvRows = [
  { name: "Priya Sharma", email: "priya@example.com", status: "Ready" },
  { name: "Daniel Okoye", email: "daniel@example.com", status: "Ready" },
  { name: "Priya Sharma", email: "priya@example.com", status: "Duplicate" },
  { name: "Mei Tanaka", email: "mei.tanaka@", status: "Invalid email" },
];

const statusStyles = {
  Ready: "bg-emerald-50 text-emerald-700",
  Duplicate: "bg-amber-50 text-amber-700",
  "Invalid email": "bg-rose-50 text-rose-700",
};

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } },
};

/* ------------------------------- Card shell ------------------------------- */

const Card = ({
  className = "",
  dark = false,
  icon: Icon,
  iconTone,
  title,
  badge,
  description,
  points,
  children,
}) => (
  <motion.article
    variants={cardVariants}
    whileHover={{ y: -5 }}
    transition={{ duration: 0.3, ease: "easeOut" }}
    className={`group relative overflow-hidden rounded-3xl border p-7 shadow-sm transition-all duration-300 hover:shadow-xl sm:p-8 ${
      dark
        ? "border-indigo-900 bg-indigo-950 text-white"
        : "border-slate-200 bg-white hover:border-indigo-200"
    } ${className}`}
  >
    {dark && (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
        />
      </>
    )}

    <div className="relative flex h-full flex-col">
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
        >
          <Icon size={24} strokeWidth={1.8} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={`text-xl font-semibold tracking-tight sm:text-2xl ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            {title}
          </h3>
          {badge && (
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-medium text-indigo-100">
              {badge}
            </span>
          )}
        </div>
      </div>

      <p
        className={`mt-5 max-w-xl leading-7 ${
          dark ? "text-indigo-100/80" : "text-slate-600"
        }`}
      >
        {description}
      </p>

      <div className="mt-6">{children}</div>

      <ul className="mt-auto grid gap-2.5 pt-6 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {points.map((point) => (
          <li
            key={point}
            className={`flex items-start gap-2.5 text-sm ${
              dark ? "text-indigo-100/90" : "text-slate-600"
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full p-1 ${
                dark
                  ? "bg-white/10 text-indigo-200"
                  : "bg-indigo-50 text-indigo-600"
              }`}
            >
              <Check size={12} strokeWidth={3} />
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  </motion.article>
);

/* --------------------------- Mini product previews ------------------------- */

const ChatPreview = ({ reduceMotion }) => {
  const messages = [
    { from: "user", text: "How many candidates are in the interview stage?" },
    {
      from: "bot",
      text: "32 candidates are in the interview stage right now.",
    },
    { from: "user", text: "What does our leave policy say about carry-over?" },
    {
      from: "bot",
      text: "Here's the relevant section from your HR policy.",
      source: "Leave policy.pdf",
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
    >
      {messages.map((m, i) => (
        <motion.div
          key={i}
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.4, delay: 0.4 + i * 0.35, ease: "easeOut" }}
          className={
            m.from === "user"
              ? "ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-white/10 px-4 py-2.5 text-sm text-white"
              : "w-fit max-w-[92%] rounded-2xl rounded-bl-md border border-white/10 bg-indigo-500/25 px-4 py-2.5 text-sm text-indigo-50"
          }
        >
          {m.text}
          {m.source && (
            <span className="mt-2 flex w-fit items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs text-indigo-100">
              <FileText size={13} />
              {m.source}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
};

const JobsPreview = () => (
  <div
    aria-hidden="true"
    className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70"
  >
    {jobs.map((job) => (
      <div
        key={job.title}
        className="flex items-center justify-between px-4 py-3"
      >
        <div>
          <p className="text-sm font-medium text-slate-800">{job.title}</p>
          <p className="text-xs text-slate-500">{job.applicants} applicants</p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
            job.open
              ? "bg-emerald-50 text-emerald-700"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {job.open ? "Open" : "Closed"}
        </span>
      </div>
    ))}
  </div>
);

const CandidatesPreview = () => (
  <div aria-hidden="true" className="space-y-3">
    <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-400">
      <Search size={16} />
      Search candidates
    </div>

    <div className="flex flex-wrap gap-2">
      {stages.map((stage) => (
        <span
          key={stage}
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            stage === "Interview"
              ? "bg-violet-600 text-white"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {stage}
        </span>
      ))}
    </div>

    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/70">
      {candidates.map((c) => (
        <div key={c.name} className="flex items-center gap-3 px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
            {c.initials}
          </span>
          <div>
            <p className="text-sm font-medium text-slate-800">{c.name}</p>
            <p className="text-xs text-slate-500">{c.role}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const CsvPreview = () => (
  <div
    aria-hidden="true"
    className="overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/70"
  >
    <div className="grid grid-cols-[1fr_auto] gap-3 border-b border-slate-100 px-4 py-2.5 text-xs font-medium text-slate-500 sm:grid-cols-[1fr_1.3fr_auto]">
      <span>Name</span>
      <span className="hidden sm:block">Email</span>
      <span>Check</span>
    </div>

    {csvRows.map((row, i) => (
      <div
        key={i}
        className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 px-4 py-2.5 text-sm last:border-b-0 sm:grid-cols-[1fr_1.3fr_auto]"
      >
        <span className="truncate font-medium text-slate-800">{row.name}</span>
        <span className="hidden truncate text-slate-500 sm:block">
          {row.email}
        </span>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[row.status]}`}
        >
          {row.status}
        </span>
      </div>
    ))}
  </div>
);

/* --------------------------------- Section -------------------------------- */

const Features = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="features"
      className="relative scroll-mt-24 overflow-hidden border-t border-slate-100 bg-slate-50/70 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        {/* Heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto mb-16 max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-4 py-2 text-sm font-semibold text-indigo-700">
            <SparklesIcon size={16} />
            Powerful features
          </div>

          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Everything you need for
            <span className="block bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              smarter recruitment.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            From managing job openings to getting AI-powered recruitment
            insights, HirePilot brings your entire hiring workflow together.
          </p>
        </motion.div>

        {/* Bento grid */}
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-5 lg:grid-cols-12"
        >
          <Card
            dark
            className="lg:col-span-7"
            icon={Bot}
            iconTone="bg-gradient-to-br from-indigo-400 to-violet-500 text-white shadow-lg shadow-indigo-500/30"
            title="AI Recruitment Assistant"
            badge="AI powered"
            description="Interact with your recruitment data using natural language and get context-aware answers from your HR policy documents."
            points={[
              "Ask questions about candidates",
              "Get insights from recruitment data",
              "Retrieve answers from HR policies",
            ]}
          >
            <ChatPreview reduceMotion={reduceMotion} />
          </Card>

          <Card
            className="lg:col-span-5"
            icon={BriefcaseBusiness}
            iconTone="bg-indigo-50 text-indigo-600"
            title="Smart Job Management"
            description="Create, organize, and manage job openings from one centralized workspace. Keep your recruitment process structured and efficient."
            points={[
              "Create and manage job openings",
              "Track open and closed positions",
              "Organize recruitment activities",
            ]}
          >
            <JobsPreview />
          </Card>

          <Card
            className="lg:col-span-5"
            icon={Users}
            iconTone="bg-violet-50 text-violet-600"
            title="Candidate Management"
            description="Manage candidate profiles, track hiring stages, and keep every recruitment activity organized in one place."
            points={[
              "Centralized candidate profiles",
              "Track candidate hiring stages",
              "Search and filter candidates",
            ]}
          >
            <CandidatesPreview />
          </Card>

          <Card
            className="lg:col-span-7"
            icon={FileSpreadsheet}
            iconTone="bg-emerald-50 text-emerald-600"
            title="Intelligent CSV Import"
            description="Import candidate records from spreadsheets with intelligent validation, data cleaning, and duplicate detection."
            points={[
              "Upload candidate CSV files",
              "Detect duplicate and invalid records",
              "Preview data before importing",
            ]}
          >
            <CsvPreview />
          </Card>
        </motion.div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Previews use sample data.
        </p>
      </div>
    </section>
  );
};

export default Features;
