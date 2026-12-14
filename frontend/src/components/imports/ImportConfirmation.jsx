import {
  CheckCircle2,
  XCircle,
  Users,
  UploadCloud,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";

const ImportConfirmation = ({
  previewData,
  selectedJob,
  onConfirm,
  loading,
}) => {
  if (!previewData) return null;

  const summary = previewData.summary || {};

  const records = previewData.records || [];

  const validCandidates = records.filter(
    (candidate) =>
      candidate.is_valid &&
      !candidate.is_duplicate &&
      !candidate.database_duplicate,
  );

  const totalRecords = summary.total_records ?? records.length;
  const validCount = validCandidates.length;
  const excludedCount = totalRecords - validCount;

  const handleConfirm = () => {
    if (!selectedJob) return;

    if (validCount === 0) return;

    onConfirm(validCandidates);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-slate-900">
          Review & Confirm Import
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Review the import summary before adding candidates to your database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-indigo-50 p-4">
          <div className="flex items-center gap-2 text-indigo-600">
            <Users size={18} />
            <span className="text-sm font-medium">Total Records</span>
          </div>

          <p className="mt-3 text-2xl font-bold text-indigo-700">
            {totalRecords}
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-emerald-600">
            <CheckCircle2 size={18} />
            <span className="text-sm font-medium">Ready to Import</span>
          </div>

          <p className="mt-3 text-2xl font-bold text-emerald-700">
            {validCount}
          </p>
        </div>

        <div className="rounded-xl bg-red-50 p-4">
          <div className="flex items-center gap-2 text-red-600">
            <XCircle size={18} />
            <span className="text-sm font-medium">Excluded Records</span>
          </div>

          <p className="mt-3 text-2xl font-bold text-red-700">
            {excludedCount}
          </p>
        </div>
      </div>

      {excludedCount > 0 && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-amber-600" />

          <div>
            <p className="text-sm font-semibold text-amber-800">
              Some records will be excluded
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              Invalid records and duplicate candidates will not be included in
              this import.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm text-slate-600">
          Selected job:{" "}
          <span className="font-semibold text-slate-900">
            {selectedJob ? "Job selected" : "No job selected"}
          </span>
        </p>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={!selectedJob || validCount === 0 || loading}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="animate-spin" />
              Importing Candidates...
            </>
          ) : (
            <>
              <UploadCloud size={18} />
              Confirm & Import {validCount} Candidates
            </>
          )}
        </button>

        {!selectedJob && (
          <p className="mt-2 text-xs text-red-500">
            Please select a job before confirming the import.
          </p>
        )}
      </div>
    </div>
  );
};

export default ImportConfirmation;
