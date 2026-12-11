import {
  X,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Calendar,
  Clock,
  FileText,
  User,
  GraduationCap,
} from "lucide-react";

const CandidateDetails = ({ candidate, onClose }) => {
  if (!candidate) return null;

  const stageStyles = {
    applied: "bg-blue-50 text-blue-700",
    screening: "bg-amber-50 text-amber-700",
    interview: "bg-violet-50 text-violet-700",
    technical_interview: "bg-indigo-50 text-indigo-700",
    hr_interview: "bg-cyan-50 text-cyan-700",
    selected: "bg-emerald-50 text-emerald-700",
    rejected: "bg-red-50 text-red-700",
  };

  const formatStage = (stage = "") =>
    stage.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Candidate Profile
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Candidate Details
            </h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-7 p-6">
          {/* Profile Overview */}
          <div className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50 p-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold text-white shadow-lg shadow-indigo-200">
              {candidate.full_name?.charAt(0)?.toUpperCase() || "?"}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold text-slate-900">
                {candidate.full_name}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {candidate.jobs?.title || "No associated job"}
              </p>

              <div className="mt-3">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    stageStyles[candidate.current_stage] ||
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {formatStage(candidate.current_stage)}
                </span>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <section>
            <h3 className="mb-5 text-sm font-bold text-slate-900">
              Contact Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <DetailItem
                icon={Mail}
                label="Email Address"
                value={candidate.email}
              />

              <DetailItem
                icon={Phone}
                label="Phone Number"
                value={candidate.phone}
              />

              <DetailItem
                icon={Briefcase}
                label="Department"
                value={candidate.jobs?.department}
              />

              <DetailItem
                icon={MapPin}
                label="Job Location"
                value={candidate.jobs?.location}
              />
            </div>
          </section>

          {/* Professional Information */}
          <section>
            <h3 className="mb-5 text-sm font-bold text-slate-900">
              Professional Information
            </h3>

            <div className="grid gap-5 sm:grid-cols-2">
              <DetailItem
                icon={GraduationCap}
                label="Experience"
                value={`${candidate.experience ?? 0} years`}
              />

              <DetailItem
                icon={Clock}
                label="Notice Period"
                value={
                  candidate.notice_period_days != null
                    ? `${candidate.notice_period_days} days`
                    : "Not provided"
                }
              />

              <DetailItem
                icon={Calendar}
                label="Application Date"
                value={formatDate(candidate.created_at)}
              />

              <DetailItem
                icon={Calendar}
                label="Last Updated"
                value={formatDate(candidate.updated_at)}
              />
            </div>
          </section>

          {/* Skills */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-slate-900">Skills</h3>

            {candidate.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {candidate.skills.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">No skills added.</p>
            )}
          </section>

          {/* Resume */}
          <section className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <FileText size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Candidate Resume
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    View or download the uploaded resume.
                  </p>
                </div>
              </div>

              {candidate.resume_url ? (
                <a
                  href={candidate.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  View Resume
                </a>
              ) : (
                <span className="text-xs text-slate-400">
                  No resume uploaded
                </span>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CandidateDetails;
