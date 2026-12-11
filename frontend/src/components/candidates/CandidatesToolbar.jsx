import { Search, RefreshCw, SlidersHorizontal } from "lucide-react";

const stages = [
  "applied",
  "screening",
  "interview",
  "technical_interview",
  "hr_interview",
  "selected",
  "rejected",
];

const formatStage = (stage) =>
  stage.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const CandidatesToolbar = ({
  search,
  setSearch,
  stageFilter,
  setStageFilter,
  onRefresh,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row">
      {/* Search */}
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by candidate name or email..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
        />
      </div>

      {/* Stage Filter */}
      <div className="relative sm:w-56">
        <SlidersHorizontal
          size={16}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
        >
          <option value="all">All Stages</option>

          {stages.map((stage) => (
            <option key={stage} value={stage}>
              {formatStage(stage)}
            </option>
          ))}
        </select>
      </div>

      {/* Refresh */}
      <button
        onClick={onRefresh}
        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
      >
        <RefreshCw size={16} />
        Refresh
      </button>
    </div>
  );
};

export default CandidatesToolbar;
