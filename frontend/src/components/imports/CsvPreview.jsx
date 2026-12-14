import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Users,
  Mail,
} from "lucide-react";

const CsvPreview = ({ previewData }) => {
  if (!previewData) return null;

  const summary = previewData.summary || {};

  const records = previewData.records || [];

  const stats = [
    {
      label: "Total Records",
      value: summary.total_records ?? 0,
      icon: Users,
      color: "text-indigo-600 bg-indigo-50",
    },
    {
      label: "Valid Records",
      value: summary.valid_records ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Invalid Records",
      value: summary.invalid_records ?? 0,
      icon: XCircle,
      color: "text-red-600 bg-red-50",
    },
    {
      label: "Database Duplicates",
      value: summary.database_duplicates ?? 0,
      icon: Mail,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  const getStatus = (record) => {
    if (record.database_duplicate || record.is_duplicate) {
      return {
        label: "Duplicate",
        className: "bg-amber-50 text-amber-700",
      };
    }

    if (!record.is_valid) {
      return {
        label: "Invalid",
        className: "bg-red-50 text-red-700",
      };
    }

    return {
      label: "Valid",
      className: "bg-emerald-50 text-emerald-700",
    };
  };

  return (
    <div className="mt-8 space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-semibold text-slate-900">Candidate Preview</h3>
          <p className="mt-1 text-sm text-slate-500">
            Review candidate information and validation results before
            importing.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Candidate</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Experience</th>
                <th className="px-5 py-4">Skills</th>
                <th className="px-5 py-4">Stage</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Errors</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {records.map((record, index) => {
                const status = getStatus(record);

                return (
                  <tr key={index} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {record.full_name || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {record.email || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {record.phone || "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {record.experience ?? "—"} years
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-slate-600">
                      {Array.isArray(record.skills)
                        ? record.skills.join(", ") || "—"
                        : record.skills || "—"}
                    </td>

                    <td className="px-5 py-4 capitalize text-slate-600">
                      {record.current_stage?.replaceAll("_", " ") || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </td>

                    <td className="max-w-[240px] px-5 py-4">
                      {record.errors?.length ? (
                        <div className="flex items-start gap-2 text-xs text-red-600">
                          <AlertTriangle
                            size={15}
                            className="mt-0.5 shrink-0"
                          />
                          <span>{record.errors.join(", ")}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-emerald-600">
                          No errors
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}

              {records.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No candidate records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CsvPreview;
