import { useEffect, useMemo, useState } from "react";
import { Users, Search, RefreshCw, Mail, Phone, Briefcase } from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api";
import CandidatesStats from "../components/candidates/CandidatesStats";

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  // Fetch candidates from FastAPI
  const fetchCandidates = async () => {
    try {
      setLoading(true);

      const response = await API.get("/api/candidates/");
      setCandidates(response.data);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);

      toast.error(error.response?.data?.detail || "Unable to fetch candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Search and filter candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        candidate.full_name?.toLowerCase().includes(searchText) ||
        candidate.email?.toLowerCase().includes(searchText);

      const matchesStage =
        stageFilter === "all" || candidate.current_stage === stageFilter;

      return matchesSearch && matchesStage;
    });
  }, [candidates, search, stageFilter]);

  const stages = [
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
  ];

  const stageStyles = {
    applied: "bg-blue-50 text-blue-700",
    screening: "bg-amber-50 text-amber-700",
    interview: "bg-violet-50 text-violet-700",
    technical_interview: "bg-indigo-50 text-indigo-700",
    hr_interview: "bg-cyan-50 text-cyan-700",
    selected: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Recruitment Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Candidates
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage applicants and track their recruitment journey.
          </p>
        </div>

        <button
          onClick={() => toast("Candidate form is coming next.")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Users size={18} />
          Add Candidate
        </button>
      </div>

      {/* Candidate Statistics */}
      <CandidatesStats candidates={candidates} />

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by candidate name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400"
        >
          <option value="all">All Stages</option>

          {stages.map((stage) => (
            <option key={stage} value={stage}>
              {stage
                .replaceAll("_", " ")
                .replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>

        <button
          onClick={fetchCandidates}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Candidates List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-sm text-slate-500">Loading candidates...</p>
        </div>
      ) : filteredCandidates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Users className="mx-auto text-slate-300" size={40} />

          <h3 className="mt-4 font-semibold text-slate-800">
            No candidates found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            {candidates.length === 0
              ? "You haven't added any candidates yet."
              : "Try changing your search or filters."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="border-b border-slate-100 bg-slate-50">
                <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-6 py-4">Candidate</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Job</th>
                  <th className="px-6 py-4">Experience</th>
                  <th className="px-6 py-4">Stage</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCandidates.map((candidate) => (
                  <tr
                    key={candidate.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-600">
                          {candidate.full_name?.charAt(0)?.toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {candidate.full_name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {candidate.skills?.slice(0, 3).join(", ") ||
                              "No skills added"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="space-y-2 text-sm text-slate-500">
                        <p className="flex items-center gap-2">
                          <Mail size={14} />
                          {candidate.email}
                        </p>

                        <p className="flex items-center gap-2">
                          <Phone size={14} />
                          {candidate.phone || "Not provided"}
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Briefcase size={15} className="text-slate-400" />

                        {candidate.jobs?.title || "Job not available"}
                      </div>
                    </td>

                    <td className="px-6 py-5 text-sm text-slate-600">
                      {candidate.experience ?? 0} years
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                          stageStyles[candidate.current_stage] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {candidate.current_stage?.replaceAll("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Candidates;
