import { useState } from "react";
import { CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import CsvUpload from "../components/imports/CsvUpload";
import CsvPreview from "../components/imports/CsvPreview";
import JobSelection from "../components/imports/JobSelection";
import ImportConfirmation from "../components/imports/ImportConfirmation";

import importService from "../services/importService";
import ImportHistory from "../components/imports/ImportHistory";

const ImportCandidates = () => {
  const [previewData, setPreviewData] = useState(null);
  const [filename, setFilename] = useState("");
  const [selectedJob, setSelectedJob] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const handlePreviewReady = (data, name) => {
    setPreviewData(data);
    setFilename(name);
    setImportResult(null);
  };

  const handleJobChange = (jobId) => {
    setSelectedJob(jobId);
    setImportResult(null);
  };

  const handleConfirmImport = async (validCandidates) => {
    if (!selectedJob || !validCandidates.length) {
      toast.error("Select a job and ensure valid candidates are available.");
      return;
    }

    const payload = {
      job_id: selectedJob,
      candidates: validCandidates.map((candidate) => ({
        full_name: candidate.full_name,
        email: candidate.email,
        phone: candidate.phone || null,
        experience: candidate.experience ?? 0,
        skills: Array.isArray(candidate.skills) ? candidate.skills : [],
        notice_period_days: candidate.notice_period_days ?? null,
        current_stage: candidate.current_stage || "applied",
        resume_url: null,
      })),
    };

    try {
      setIsImporting(true);

      const result = await importService.confirmImport(payload);

      setImportResult(result);

      if (result.failed_records > 0) {
        toast.success(
          `Import completed: ${result.imported_records} imported, ${result.failed_records} failed.`,
        );
      } else {
        toast.success(
          `${result.imported_records} candidates imported successfully!`,
        );
      }
    } catch (error) {
      console.error("Candidate import failed:", error);

      toast.error(
        error.response?.data?.detail || "Unable to import candidates.",
      );
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
          <Sparkles size={16} />
          Recruitment Workspace
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Bulk Candidate Import
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Import multiple candidates using a CSV file. Clean, validate, and
          review records before adding them to your recruitment pipeline.
        </p>
      </div>

      {/* Upload */}
      <CsvUpload onPreviewReady={handlePreviewReady} />

      {/* Job Selection */}
      {previewData && (
        <JobSelection selectedJob={selectedJob} onJobChange={handleJobChange} />
      )}

      {/* Preview */}
      {previewData && (
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Candidate Preview
            </h2>
            <p className="mt-1 text-sm text-slate-500">Reviewing: {filename}</p>
          </div>

          <CsvPreview previewData={previewData} />
        </div>
      )}

      {/* Confirmation */}
      {previewData && (
        <ImportConfirmation
          previewData={previewData}
          selectedJob={selectedJob}
          onConfirm={handleConfirmImport}
          loading={isImporting}
        />
      )}

      {/* Import Result */}
      {importResult && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                Import Process Completed
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {importResult.message}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">Total Records</p>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {importResult.total_records}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Imported</p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">
                {importResult.imported_records}
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-sm text-red-700">Failed</p>
              <p className="mt-2 text-2xl font-bold text-red-700">
                {importResult.failed_records}
              </p>
            </div>
          </div>

          {importResult.errors?.length > 0 && (
            <div className="mt-5 rounded-xl border border-amber-100 bg-amber-50 p-4">
              <div className="flex items-center gap-2 font-semibold text-amber-800">
                <AlertCircle size={17} />
                Import errors
              </div>

              <div className="mt-3 space-y-2">
                {importResult.errors.map((error, index) => (
                  <p key={index} className="text-sm text-amber-700">
                    Record {error.record}: {error.error}
                  </p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Import History */}
      <div className="pt-4">
        <ImportHistory />
      </div>
    </div>
  );
};

export default ImportCandidates;
