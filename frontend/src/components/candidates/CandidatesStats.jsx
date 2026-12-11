import {
  Users,
  ClipboardList,
  CalendarCheck,
  UserCheck,
  UserX,
} from "lucide-react";

const CandidatesStats = ({ candidates = [] }) => {
  const stats = [
    {
      label: "Total Candidates",
      value: candidates.length,
      icon: Users,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      label: "Applied / Screening",
      value: candidates.filter((c) =>
        ["applied", "screening"].includes(c.current_stage),
      ).length,
      icon: ClipboardList,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Interviews",
      value: candidates.filter((c) =>
        ["interview", "technical_interview", "hr_interview"].includes(
          c.current_stage,
        ),
      ).length,
      icon: CalendarCheck,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: "Selected",
      value: candidates.filter((c) => c.current_stage === "selected").length,
      icon: UserCheck,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "Rejected",
      value: candidates.filter((c) => c.current_stage === "rejected").length,
      icon: UserX,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
            >
              <Icon size={21} />
            </div>

            <p className="mt-4 text-sm font-medium text-slate-500">
              {stat.label}
            </p>

            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {stat.value}
            </h3>
          </div>
        );
      })}
    </div>
  );
};

export default CandidatesStats;
