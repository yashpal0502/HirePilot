import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BriefcaseBusiness, MapPin, Users, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import API from "../../services/api";

const ActiveJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveJobs = async () => {
      try {
        const { data } = await API.get("/api/dashboard/active-jobs");
        setJobs(data);
      } catch (error) {
        console.error("Failed to fetch active jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveJobs();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white my-5 p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Active Job Openings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your currently open positions.
          </p>
        </div>

        <Link
          to="/jobs"
          className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all <ArrowUpRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl bg-slate-100"
            />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="py-10 text-center">
          <BriefcaseBusiness
            className="mx-auto mb-3 text-slate-400"
            size={32}
          />
          <h3 className="font-medium text-slate-800">No active jobs yet</h3>
          <p className="mt-1 text-sm text-slate-500">
            Create your first job opening to get started.
          </p>
          <Link
            to="/jobs"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Manage Jobs
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-indigo-200 hover:bg-indigo-50/30 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-slate-900">
                  {job.title}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {job.department || "General"}
                </p>

                <div className="mt-2 flex items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {job.location || "Not specified"}
                  </span>

                  <span className="flex items-center gap-1">
                    <Users size={14} />
                    {job.candidate_count} candidates
                  </span>
                </div>
              </div>

              <span className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                Open
              </span>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
};

export default ActiveJobs;
