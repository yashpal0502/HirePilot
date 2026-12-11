import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Phone,
  Briefcase,
  Plus,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api";
import CandidatesStats from "../components/candidates/CandidatesStats";
import CandidatesToolbar from "../components/candidates/CandidatesToolbar";
import CandidatesTable from "../components/candidates/CandidatesTable";
import CandidateDetails from "../components/candidates/CandidateDetails";
import CandidateForm from "../components/candidates/CandidateForm";
import DeleteCandidateModal from "../components/candidates/DeleteCandidateModal";

const Candidates = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [candidateToDelete, setCandidateToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Fetch candidates from FastAPI
  const fetchCandidates = async () => {
    try {
      setLoading(true);

      const response = await API.get("/api/candidates/");
      setCandidates(response.data);
    } catch (error) {
      console.error("Failed to fetch candidates:", error);

      toast.error(error.response?.data?.detail || "Unable to fetch candidates");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCandidate = async () => {
    if (!candidateToDelete) return;

    try {
      setDeleting(true);

      await API.delete(`/api/candidates/${candidateToDelete.id}`);

      toast.success("Candidate deleted successfully");

      setCandidateToDelete(null);

      await fetchCandidates();
    } catch (error) {
      console.error("Delete candidate error:", error);

      toast.error(error.response?.data?.detail || "Failed to delete candidate");
    } finally {
      setDeleting(false);
    }
  };

  const handleStageChange = async (candidate, newStage) => {
    if (candidate.current_stage === newStage) return;

    try {
      await API.patch(`/api/candidates/${candidate.id}`, {
        current_stage: newStage,
      });

      toast.success("Candidate stage updated");

      await fetchCandidates();
    } catch (error) {
      console.error("Stage update error:", error);

      toast.error(
        error.response?.data?.detail || "Failed to update candidate stage",
      );
    }
  };

  const handleView = (candidate) => {
    setSelectedCandidate(candidate);
    setShowDetails(true);
  };

  const handleEdit = (candidate) => {
    setSelectedCandidate(candidate);
    setShowForm(true);
  };

  const handleDelete = (candidate) => {
    setCandidateToDelete(candidate);
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Search and filter candidates
  const filteredCandidates = useMemo(() => {
    return candidates.filter((candidate) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        candidate.full_name?.toLowerCase().includes(searchText) ||
        candidate.email?.toLowerCase().includes(searchText);

      const matchesStage =
        stageFilter === "all" || candidate.current_stage === stageFilter;

      return matchesSearch && matchesStage;
    });
  }, [candidates, search, stageFilter]);

  const stages = [
    "applied",
    "screening",
    "interview",
    "technical_interview",
    "hr_interview",
    "selected",
    "rejected",
  ];

  const stageStyles = {
    applied: "bg-blue-50 text-blue-700",
    screening: "bg-amber-50 text-amber-700",
    interview: "bg-violet-50 text-violet-700",
    technical_interview: "bg-indigo-50 text-indigo-700",
    hr_interview: "bg-cyan-50 text-cyan-700",
    selected: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Recruitment Management
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Candidates
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage applicants and track their recruitment journey.
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedCandidate(null);
            setShowForm(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Candidate
        </button>
      </div>

      {/* Candidate Statistics */}
      <CandidatesStats candidates={candidates} />

      {/* Search and Filters */}
      <CandidatesToolbar
        search={search}
        setSearch={setSearch}
        stageFilter={stageFilter}
        setStageFilter={setStageFilter}
        onRefresh={fetchCandidates}
      />

      {/* Candidates List */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-sm text-slate-500">Loading candidates...</p>
        </div>
      ) : (
        <CandidatesTable
          candidates={filteredCandidates}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onStageChange={handleStageChange}
        />
      )}

      {showDetails && (
        <CandidateDetails
          candidate={selectedCandidate}
          onClose={() => {
            setShowDetails(false);
            setSelectedCandidate(null);
          }}
        />
      )}

      {showForm && (
        <CandidateForm
          candidate={selectedCandidate}
          onClose={() => {
            setShowForm(false);
            setSelectedCandidate(null);
          }}
          onSuccess={fetchCandidates}
        />
      )}

      <DeleteCandidateModal
        candidate={candidateToDelete}
        onClose={() => setCandidateToDelete(null)}
        onConfirm={handleDeleteCandidate}
        loading={deleting}
      />
    </div>
  );
};

export default Candidates;
