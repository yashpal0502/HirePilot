import {
  Mail,
  Phone,
  Briefcase,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

const stageStyles = {
  applied: "bg-blue-50 text-blue-700",
  screening: "bg-amber-50 text-amber-700",
  interview: "bg-violet-50 text-violet-700",
  technical_interview: "bg-indigo-50 text-indigo-700",
  hr_interview: "bg-cyan-50 text-cyan-700",
  selected: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

const formatStage = (stage = "") =>
  stage.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

const CandidatesTable = ({
  candidates = [],
  onView,
  onEdit,
  onDelete,
  onStageChange,
}) => {
  if (!candidates.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <Briefcase className="mx-auto text-slate-300" size={40} />

        <h3 className="mt-4 font-semibold text-slate-800">
          No candidates found
        </h3>

        <p className="mt-2 text-sm text-slate-500">
          Try changing your search or filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left">
          <thead className="border-b border-slate-100 bg-slate-50">
            <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-6 py-4">Candidate</th>
              <th className="px-6 py-4">Contact</th>
              <th className="px-6 py-4">Job</th>
              <th className="px-6 py-4">Experience</th>
              <th className="px-6 py-4 text-center">Stage</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {candidates.map((candidate) => (
              <tr
                key={candidate.id}
                className="transition hover:bg-slate-50/70"
              >
                {/* Candidate */}
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-600">
                      {candidate.full_name?.charAt(0)?.toUpperCase() || "?"}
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

                {/* Contact */}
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

                {/* Job */}
                <td className="px-6 py-5">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Briefcase size={15} className="text-slate-400" />

                    {candidate.jobs?.title || "Job not available"}
                  </div>
                </td>

                {/* Experience */}
                <td className="px-6 py-5 text-sm text-slate-600">
                  {candidate.experience ?? 0} years
                </td>

                {/* Stage */}
                <td className="px-6 py-4 text-center align-middle">
                  <select
                    value={candidate.current_stage}
                    onChange={(e) => onStageChange(candidate, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="applied">Applied</option>
                    <option value="screening">Screening</option>
                    <option value="interview">Interview</option>
                    <option value="technical_interview">
                      Technical Interview
                    </option>
                    <option value="hr_interview">HR Interview</option>
                    <option value="selected">Selected</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </td>

                {/* Actions */}
                <td className="px-6 py-5">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onView?.(candidate)}
                      title="View candidate"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                    >
                      <Eye size={17} />
                    </button>

                    <button
                      onClick={() => onEdit?.(candidate)}
                      title="Edit candidate"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => onDelete?.(candidate)}
                      title="Delete candidate"
                      className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidatesTable;
