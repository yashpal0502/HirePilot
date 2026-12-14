import { useRef, useState } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import importService from "../../services/importService";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CsvUpload = ({ onPreviewReady }) => {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const validateFile = (selectedFile) => {
    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      toast.error("Please select a CSV file.");
      return false;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("File size must be less than 5 MB.");
      return false;
    }

    if (selectedFile.size === 0) {
      toast.error("The selected file is empty.");
      return false;
    }

    return true;
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile || !validateFile(selectedFile)) return;

    setFile(selectedFile);
    setUploadResult(null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    const droppedFile = event.dataTransfer.files[0];
    handleFileSelect(droppedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a CSV file first.");
      return;
    }

    try {
      setIsUploading(true);

      const result = await importService.previewCsv(file);

      setUploadResult(result);
      toast.success("CSV validated successfully!");

      onPreviewReady?.(result, file.name);
    } catch (error) {
      toast.error(
        error.response?.data?.detail || "Unable to process CSV file.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setUploadResult(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes) => {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Import Candidates
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Upload a CSV file to add multiple candidates to your recruitment
          pipeline.
        </p>
      </div>

      {!file ? (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${
            isDragging
              ? "border-indigo-500 bg-indigo-50"
              : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50"
          }`}
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
            <UploadCloud size={28} />
          </div>

          <h3 className="font-semibold text-slate-800">
            Drag and drop your CSV file here
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            or <span className="font-medium text-indigo-600">browse files</span>
          </p>

          <p className="mt-4 text-xs text-slate-400">
            CSV format only · Maximum file size: 5 MB
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            hidden
            onChange={(event) => handleFileSelect(event.target.files[0])}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <FileSpreadsheet size={22} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {file.name}
                </p>
                <p className="text-xs text-slate-500">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <button
              onClick={removeFile}
              disabled={isUploading}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>

          {uploadResult && (
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 size={17} />
              CSV processed successfully.{" "}
              {uploadResult.summary?.total_records ??
                uploadResult.total_records}{" "}
              records found.
            </div>
          )}
        </div>
      )}

      {file && (
        <div className="mt-5 flex justify-end">
          <button
            onClick={handleUpload}
            disabled={isUploading}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Processing CSV...
              </>
            ) : (
              <>
                <UploadCloud size={17} />
                Validate & Preview
              </>
            )}
          </button>
        </div>
      )}

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        <p>
          Candidates will not be added immediately. You will review the
          validation results before confirming the import.
        </p>
      </div>
    </div>
  );
};

export default CsvUpload;
