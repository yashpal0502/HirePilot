import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  Briefcase,
  Users,
  Search,
  MessagesSquare,
  UserCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import API from "../../services/api";
import StatCard from "./StatCard";

const statConfig = [
  {
    key: "total_jobs",
    title: "Total Jobs",
    icon: BriefcaseBusiness,
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    key: "active_jobs",
    title: "Active Jobs",
    icon: Briefcase,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    key: "total_candidates",
    title: "Total Candidates",
    icon: Users,
    color: "bg-violet-50 text-violet-600",
  },
  {
    key: "in_screening",
    title: "In Screening",
    icon: Search,
    color: "bg-amber-50 text-amber-600",
  },
  {
    key: "in_interview",
    title: "In Interview",
    icon: MessagesSquare,
    color: "bg-sky-50 text-sky-600",
  },
  {
    key: "selected",
    title: "Selected",
    icon: UserCheck,
    color: "bg-green-50 text-green-600",
  },
];

const DashboardStats = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await API.get("/api/dashboard/stats");
        setStats(response.data);
      } catch (error) {
        console.error("Dashboard statistics error:", error);
        toast.error(
          error.response?.data?.detail ||
            "Unable to load recruitment statistics",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">
          Recruitment Overview
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Monitor your recruitment performance at a glance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statConfig.map((item) => (
          <StatCard
            key={item.key}
            title={item.title}
            value={stats[item.key]}
            icon={item.icon}
            color={item.color}
            loading={loading}
          />
        ))}
      </div>
    </section>
  );
};

export default DashboardStats;
