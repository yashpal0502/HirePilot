import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Users } from "lucide-react";
import API from "../../../services/api";

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#0ea5e9",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#64748b",
];

const formatStage = (stage) =>
  stage.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const HiringStageChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await API.get("/api/dashboard/stage-distribution");
        setData(response.data);
      } catch (error) {
        console.error("Failed to fetch hiring stage distribution:", error);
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
        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
          <Users size={20} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">
            Candidates by Hiring Stage
          </h3>
          <p className="text-sm text-slate-500">Current recruitment pipeline</p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
      ) : total === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <Users size={32} className="mb-3 text-slate-300" />
          <p className="font-medium text-slate-700">No candidate data yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Candidate stage analytics will appear here.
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
                  nameKey="stage"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.stage}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [value, formatStage(name)]}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-900">{total}</span>
              <span className="text-xs text-slate-500">Candidates</span>
            </div>
          </div>

          <div className="space-y-3">
            {data.map((item, index) => (
              <div
                key={item.stage}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="truncate text-sm text-slate-600">
                    {formatStage(item.stage)}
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

export default HiringStageChart;
