import { useState } from "react";
import { FileSpreadsheet, ShieldCheck, Sparkles } from "lucide-react";

import CsvUpload from "../components/imports/CsvUpload";
import CsvPreview from "../components/imports/CsvPreview";

const ImportCandidates = () => {
  const [previewData, setPreviewData] = useState(null);
  const [filename, setFilename] = useState("");

  const handlePreviewReady = (data, name) => {
    setPreviewData(data);
    setFilename(name);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Sparkles size={16} />
            Recruitment Workspace
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bulk Candidate Import
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Import multiple candidates into HirePilot using a CSV file.
            Automatically clean data, identify duplicates, and validate
            candidate information before importing.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5">
          <ShieldCheck size={18} className="text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700">
            Review before import
          </span>
        </div>
      </div>

      {/* Import Instructions */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            number: "01",
            title: "Upload CSV",
            description: "Select your candidate spreadsheet.",
          },
          {
            number: "02",
            title: "Review Records",
            description: "Check validation errors and duplicates.",
          },
          {
            number: "03",
            title: "Confirm Import",
            description: "Approve records before adding them.",
          },
        ].map((step) => (
          <div
            key={step.number}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <span className="text-xs font-bold tracking-wider text-indigo-500">
              STEP {step.number}
            </span>

            <h3 className="mt-2 font-semibold text-slate-900">{step.title}</h3>

            <p className="mt-1 text-sm text-slate-500">{step.description}</p>
          </div>
        ))}
      </div>

      {/* CSV Upload */}
      <CsvUpload onPreviewReady={handlePreviewReady} />

      {/* Preview */}
      {previewData && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FileSpreadsheet size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">Import Preview</h2>

              <p className="text-xs text-slate-500">Reviewing: {filename}</p>
            </div>
          </div>

          <CsvPreview previewData={previewData} />
        </div>
      )}
    </div>
  );
};

export default ImportCandidates;
