import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { BriefcaseBusiness } from "lucide-react";
import API from "../../../services/api";

const STATUS_CONFIG = {
  open: { label: "Open", color: "#10b981" },
  closed: { label: "Closed", color: "#64748b" },
  on_hold: { label: "On Hold", color: "#f59e0b" },
};

const JobsStatusChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await API.get("/api/dashboard/job-distribution");
        setData(response.data);
      } catch (error) {
        console.error("Failed to fetch job distribution:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
          <BriefcaseBusiness size={20} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">Jobs by Status</h3>
          <p className="text-sm text-slate-500">
            Overview of your job openings
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      ) : total === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <BriefcaseBusiness size={32} className="mb-3 text-slate-300" />
          <p className="font-medium text-slate-700">No job data yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Job status analytics will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
          <div className="relative h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {data.map((item) => (
                    <Cell
                      key={item.status}
                      fill={STATUS_CONFIG[item.status]?.color || "#94a3b8"}
                    />
                  ))}
                </Pie>

                <Tooltip
                  formatter={(value, name) => [
                    value,
                    STATUS_CONFIG[name]?.label || name,
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900">{total}</span>
              <span className="text-xs text-slate-500">Total Jobs</span>
            </div>
          </div>

          <div className="space-y-4">
            {data.map((item) => (
              <div
                key={item.status}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STATUS_CONFIG[item.status]?.color || "#94a3b8",
                    }}
                  />
                  <span className="text-sm text-slate-600">
                    {STATUS_CONFIG[item.status]?.label || item.status}
                  </span>
                </div>

                <span className="text-sm font-semibold text-slate-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default JobsStatusChart;
