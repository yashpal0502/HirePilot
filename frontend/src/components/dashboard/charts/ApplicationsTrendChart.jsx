import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";
import API from "../../../services/api";

const ApplicationsTrendChart = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await API.get("/api/dashboard/application-trend");
        setData(response.data);
      } catch (error) {
        console.error("Failed to fetch application trend:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const totalApplications = data.reduce(
    (sum, item) => sum + item.applications,
    0,
  );

  const chartData = data.map((item) => ({
    ...item,
    displayDate: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
            <TrendingUp size={20} />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">Application Trends</h3>
            <p className="text-sm text-slate-500">
              Applications received over the last 30 days
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-indigo-50 px-3 py-2">
          <p className="text-xs text-indigo-600">Total applications</p>
          <p className="text-xl font-bold text-indigo-700">
            {loading ? "..." : totalApplications}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-slate-100" />
      ) : data.length === 0 ? (
        <div className="flex h-72 flex-col items-center justify-center text-center">
          <TrendingUp size={32} className="mb-3 text-slate-300" />
          <p className="font-medium text-slate-700">No application data yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Your application trends will appear here.
          </p>
        </div>
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="applicationGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                minTickGap={25}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
                formatter={(value) => [value, "Applications"]}
              />

              <Area
                type="monotone"
                dataKey="applications"
                stroke="#6366f1"
                strokeWidth={2.5}
                fill="url(#applicationGradient)"
                activeDot={{ r: 6 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
};

export default ApplicationsTrendChart;
