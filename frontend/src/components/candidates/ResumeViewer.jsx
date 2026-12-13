import { useState } from "react";
import { FileText, ExternalLink, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "../../services/supabase";

const BUCKET_NAME = "candidate-resumes";
const URL_EXPIRY = 60 * 5; // 5 minutes

const ResumeViewer = ({ resumePath }) => {
  const [loading, setLoading] = useState(false);
  const [signedUrl, setSignedUrl] = useState(null);

  const handleGenerateUrl = async () => {
    if (!resumePath) {
      toast.error("No resume available");
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .createSignedUrl(resumePath, URL_EXPIRY);

      if (error) throw error;

      setSignedUrl(data.signedUrl);

      toast.success("Resume is ready to view");
    } catch (error) {
      console.error("Resume access error:", error);
      toast.error(error.message || "Unable to access resume");
    } finally {
      setLoading(false);
    }
  };

  if (!resumePath) {
    return <p className="text-sm text-slate-400">No resume uploaded.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleGenerateUrl}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
      >
        {loading ? (
          <Loader2 size={17} className="animate-spin" />
        ) : (
          <FileText size={17} />
        )}

        {loading ? "Preparing..." : "Generate Resume Link"}
      </button>

      {signedUrl && (
        <a
          href={signedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          View Resume
          <ExternalLink size={16} />
        </a>
      )}
    </div>
  );
};

export default ResumeViewer;
