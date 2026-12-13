import React, { useState } from "react";
import { Upload, FileText, X, Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { supabase } from "../../services/supabase";

const MAX_FILE_SIZE = 1 * 1024 * 1024;
const BUCKET_NAME = "candidate-resumes";

const ResumeUpload = ({ onUploadSuccess, existingResume }) => {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("");

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // Validate pdf
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      toast.error("Only PDF files are allowed");
      event.target.value = "";
      return;
    }

    // Validate size
    if (file.size > MAX_FILE_SIZE) {
      toast.error("Resume must not exceed 1 MB");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please login before uploading a resume");
      }

      // Generate a unique storage path
      const fileExtension = file.name.split(".").pop();
      const uniqueFileName = `${crypto.randomUUID()}.${fileExtension}`;

      const filePath = `${user.id}/${uniqueFileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      setFileName(file.name);

      // Return storage path to CandidateForm
      onUploadSuccess(filePath);

      toast.success("Resume uploaded successfully");
    } catch (error) {
      console.error("Resume upload error:", error);
      toast.error(error.message || "Resume upload failed");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDeleteResume = async () => {
    if (!existingResume) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this resume?",
    );

    if (!confirmed) return;

    try {
      setUploading(true);

      const { error } = await supabase.storage
        .from(BUCKET_NAME)
        .remove([existingResume]);

      if (error) throw error;

      setFileName("");
      onUploadSuccess(null);

      toast.success("Resume deleted successfully");
    } catch (error) {
      console.error("Resume deletion error:", error);
      toast.error(error.message || "Unable to delete resume");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-slate-700">
        Candidate Resume
      </label>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/50">
        {uploading ? (
          <Loader2 className="mb-3 animate-spin text-indigo-600" size={28} />
        ) : (
          <Upload className="mb-3 text-indigo-600" size={28} />
        )}

        <span className="text-sm font-semibold text-slate-700">
          {uploading ? "Uploading resume..." : "Click to upload resume"}
        </span>

        <span className="mt-1 text-xs text-slate-500">
          PDF only · Maximum 1 MB
        </span>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleUpload}
          disabled={uploading}
          className="hidden"
        />
      </label>

      {(fileName || existingResume) && (
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex min-w-0 items-center gap-3">
            <FileText className="shrink-0 text-indigo-600" size={22} />

            <span className="truncate text-sm font-medium text-slate-700">
              {fileName || "Previously uploaded resume"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleDeleteResume}
            disabled={uploading}
            className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            title="Delete resume"
          >
            {uploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default ResumeUpload;
