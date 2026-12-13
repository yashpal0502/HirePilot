import { useEffect, useState } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  GraduationCap,
  Clock,
  Plus,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import API from "../../services/api";
import ResumeUpload from "./ResumeUpload";

const initialForm = {
  job_id: "",
  full_name: "",
  email: "",
  phone: "",
  experience: "",
  skills: [],
  notice_period_days: "",
  current_stage: "applied",
  resume_url: "",
};

const CandidateForm = ({ candidate = null, onClose, onSuccess }) => {
  const isEditing = Boolean(candidate);

  const [formData, setFormData] = useState(initialForm);
  const [jobs, setJobs] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [errors, setErrors] = useState({});

  const [resumeUrl, setResumeUrl] = useState(candidate?.resume_url || null);

  // Fetch available jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await API.get("/api/jobs/");
        setJobs(response.data);
      } catch (error) {
        console.error("Failed to fetch jobs:", error);
        toast.error("Unable to load available jobs.");
      } finally {
        setJobsLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // Populate form when editing
  useEffect(() => {
    if (candidate) {
      setFormData({
        job_id: candidate.job_id || "",
        full_name: candidate.full_name || "",
        email: candidate.email || "",
        phone: candidate.phone || "",
        experience: candidate.experience ?? "",
        skills: candidate.skills || [],
        notice_period_days: candidate.notice_period_days ?? "",
        current_stage: candidate.current_stage || "applied",
        resume_url: candidate.resume_url || "",
      });
    } else {
      setFormData(initialForm);
    }
  }, [candidate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    if (
      formData.skills.some(
        (existing) => existing.toLowerCase() === skill.toLowerCase(),
      )
    ) {
      toast.error("This skill has already been added.");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, skill],
    }));

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.job_id) {
      newErrors.job_id = "Please select a job.";
    }

    if (formData.full_name.trim().length < 2) {
      newErrors.full_name = "Name must contain at least 2 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = "Enter a valid email address.";
    }

    if (
      formData.experience !== "" &&
      (!Number.isFinite(Number(formData.experience)) ||
        Number(formData.experience) < 0)
    ) {
      newErrors.experience = "Experience must be a non-negative number.";
    }

    if (
      formData.notice_period_days !== "" &&
      (!Number.isInteger(Number(formData.notice_period_days)) ||
        Number(formData.notice_period_days) < 0)
    ) {
      newErrors.notice_period_days =
        "Notice period must be a non-negative whole number.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      job_id: formData.job_id,
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || null,
      experience: formData.experience === "" ? 0 : Number(formData.experience),
      skills: formData.skills,
      notice_period_days:
        formData.notice_period_days === ""
          ? null
          : Number(formData.notice_period_days),
      current_stage: formData.current_stage,
      resume_url: resumeUrl || null,
    };

    try {
      setLoading(true);

      if (isEditing) {
        await API.patch(`/api/candidates/${candidate.id}`, payload);
        toast.success("Candidate updated successfully!");
      } else {
        await API.post("/api/candidates/", payload);
        toast.success("Candidate added successfully!");
      }

      await onSuccess();
      onClose();
    } catch (error) {
      console.error("Candidate operation failed:", error);

      toast.error(error.response?.data?.detail || "Unable to save candidate.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {isEditing ? "Edit Candidate" : "Add New Candidate"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update candidate information."
                : "Add a new applicant to your recruitment pipeline."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Job Selection */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Associated Job *
            </label>

            <select
              name="job_id"
              value={formData.job_id}
              onChange={handleChange}
              disabled={jobsLoading}
              className={inputClass}
            >
              <option value="">
                {jobsLoading ? "Loading jobs..." : "Select a job"}
              </option>

              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.department}
                </option>
              ))}
            </select>

            {errors.job_id && (
              <p className="mt-1 text-xs text-red-500">{errors.job_id}</p>
            )}

            {!jobsLoading && jobs.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No jobs available. Create a job before adding candidates.
              </p>
            )}
          </div>

          {/* Personal Information */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-slate-900">
              Personal Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name *
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                {errors.full_name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.full_name}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address *
                </label>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="candidate@example.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Phone Number
                </label>

                <div className="relative">
                  <Phone
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Hiring Stage
                </label>

                <select
                  name="current_stage"
                  value={formData.current_stage}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="applied">Applied</option>
                  <option value="screening">Screening</option>
                  <option value="interview">Interview</option>
                  <option value="technical_interview">
                    Technical Interview
                  </option>
                  <option value="hr_interview">HR Interview</option>
                  <option value="selected">Selected</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </section>

          {/* Professional Information */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-slate-900">
              Professional Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Experience (Years)
                </label>

                <div className="relative">
                  <GraduationCap
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="e.g. 2"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                {errors.experience && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.experience}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Notice Period (Days)
                </label>

                <div className="relative">
                  <Clock
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="notice_period_days"
                    value={formData.notice_period_days}
                    onChange={handleChange}
                    placeholder="e.g. 30"
                    className={`${inputClass} pl-11`}
                  />
                </div>

                {errors.notice_period_days && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.notice_period_days}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Skills */}
          <section>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Skills
            </label>

            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill, e.g. Python"
                className={inputClass}
              />

              <button
                type="button"
                onClick={addSkill}
                className="flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                <Plus size={17} />
                Add
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                >
                  {skill}

                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="text-indigo-500 hover:text-red-600"
                  >
                    <Trash2 size={13} />
                  </button>
                </span>
              ))}
            </div>
          </section>

          {/* Resume */}
          {/* <section>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Resume URL
            </label>

            <div className="relative">
              <FileText
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="url"
                name="resume_url"
                value={formData.resume_url}
                onChange={handleChange}
                placeholder="https://example.com/resume.pdf"
                className={`${inputClass} pl-11`}
              />
            </div>

            <p className="mt-2 text-xs text-slate-400">
              We'll implement actual resume uploading using Supabase Storage
              later.
            </p>
          </section> */}

          <ResumeUpload
            existingResume={resumeUrl}
            onUploadSuccess={(filePath) => {
              console.log("Uploaded resume path:", filePath);
              setResumeUrl(filePath);
            }}
          />

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || jobsLoading || jobs.length === 0}
              className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Candidate"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateForm;
