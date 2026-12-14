import { useEffect, useState } from "react";
import { BriefcaseBusiness, ChevronDown, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import API from "../../services/api";

const JobSelection = ({ selectedJob, onJobChange }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await API.get("/api/jobs/");
        setJobs(response.data || []);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
        toast.error("Unable to load job openings.");
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const openJobs = jobs.filter((job) => job.status === "open");

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <BriefcaseBusiness size={21} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">Select Job Opening</h3>
          <p className="text-sm text-slate-500">
            Associate imported candidates with a job.
          </p>
        </div>
      </div>

      <div className="relative">
        <select
          value={selectedJob}
          onChange={(event) => onJobChange(event.target.value)}
          disabled={loading || openJobs.length === 0}
          className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <option value="">
            {loading
              ? "Loading job openings..."
              : openJobs.length === 0
                ? "No open jobs available"
                : "Choose a job opening"}
          </option>

          {openJobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.title} — {job.department}
            </option>
          ))}
        </select>

        {loading ? (
          <LoaderCircle
            size={17}
            className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-slate-400"
          />
        ) : (
          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}
      </div>

      {!loading && openJobs.length === 0 && (
        <p className="mt-3 text-xs text-amber-600">
          Create an open job before importing candidates.
        </p>
      )}
    </div>
  );
};

export default JobSelection;
