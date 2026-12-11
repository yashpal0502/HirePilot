import { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  MapPin,
  Building2,
  Search,
  Plus,
  RefreshCw,
  PencilIcon,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api";
import JobForm from "../components/jobs/JobForm";
import DeleteJobModal from "../components/jobs/DeleteJobModal";

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showJobForm, setShowJobForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch jobs from FastAPI
  const fetchJobs = async () => {
    try {
      setLoading(true);

      const response = await API.get("/api/jobs/");
      setJobs(response.data);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);

      toast.error(error.response?.data?.detail || "Unable to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async () => {
    if (!jobToDelete) return;

    try {
      setDeleting(true);

      await API.delete(`/api/jobs/${jobToDelete.id}`);

      toast.success("Job deleted successfully!");

      setJobToDelete(null);

      await fetchJobs();
    } catch (error) {
      console.error("Job deletion failed:", error);

      const status = error.response?.status;
      const message = error.response?.data?.detail;

      if (status === 409) {
        toast.error(message || "This job has associated candidates.");
      } else if (status === 404) {
        toast.error("Job not found. Refresh the page.");
      } else {
        toast.error(message || "Unable to delete this job.");
      }
    } finally {
      setDeleting(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Calculate job statistics
  const stats = useMemo(
    () => ({
      total: jobs.length,
      open: jobs.filter((job) => job.status === "open").length,
      closed: jobs.filter((job) => job.status === "closed").length,
      onHold: jobs.filter((job) => job.status === "on_hold").length,
    }),
    [jobs],
  );

  // Search and filter jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        job.title?.toLowerCase().includes(searchText) ||
        job.department?.toLowerCase().includes(searchText) ||
        job.location?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" || job.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, statusFilter]);

  const statusStyles = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    closed: "bg-slate-100 text-slate-600 border-slate-200",
    on_hold: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Recruitment Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Job Openings
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create, manage and track all your recruitment opportunities.
          </p>
        </div>

        <button
          onClick={() => setShowJobForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Create Job
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Jobs", value: stats.total, color: "text-indigo-600" },
          {
            label: "Open Positions",
            value: stats.open,
            color: "text-emerald-600",
          },
          {
            label: "Closed Jobs",
            value: stats.closed,
            color: "text-slate-600",
          },
          { label: "On Hold", value: stats.onHold, color: "text-amber-600" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>

            <h2 className={`mt-3 text-3xl font-bold ${stat.color}`}>
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search by job title, department or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-400"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="on_hold">On Hold</option>
        </select>

        <button
          onClick={fetchJobs}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">Loading job openings...</p>
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Briefcase className="mx-auto text-slate-300" size={40} />

          <h3 className="mt-4 font-semibold text-slate-800">No jobs found</h3>

          <p className="mt-2 text-sm text-slate-500">
            {jobs.length === 0
              ? "You haven't created any job openings yet."
              : "Try changing your search or filters."}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {filteredJobs.map((job) => (
            <div
              key={job.id}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Briefcase size={22} />
                </div>

                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
                    statusStyles[job.status] || statusStyles.closed
                  }`}
                >
                  {job.status?.replace("_", " ")}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                {job.title}
              </h3>

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <Building2 size={15} />
                  {job.department}
                </span>

                <span className="flex items-center gap-2">
                  <MapPin size={15} />
                  {job.location}
                </span>
              </div>

              <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-500">
                {job.description}
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedJob(job)}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 mt-1 px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
                >
                  <PencilIcon size={15} />
                  Edit Job
                </button>

                <button
                  onClick={() => setJobToDelete(job)}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 mt-1 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-400">
                  Created{" "}
                  {job.created_at
                    ? new Date(job.created_at).toLocaleDateString()
                    : "—"}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {(showJobForm || selectedJob) && (
        <JobForm
          job={selectedJob}
          onClose={() => {
            setShowJobForm(false);
            setSelectedJob(null);
          }}
          onSuccess={fetchJobs}
        />
      )}

      {jobToDelete && (
        <DeleteJobModal
          job={jobToDelete}
          onClose={() => setJobToDelete(null)}
          onConfirm={handleDeleteJob}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Jobs;
