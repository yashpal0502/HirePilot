import { useEffect, useState } from "react";
import {
  History,
  CheckCircle2,
  AlertCircle,
  XCircle,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
} from "lucide-react";
import toast from "react-hot-toast";
import importService from "../../services/importService";

const ImportHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const pageSize = 5;

  const fetchHistory = async () => {
    try {
      setLoading(true);

      const response = await importService.getImportHistory(page, pageSize);

      setHistory(response.data ?? []);
      setTotalPages(response.total_pages ?? 0);
    } catch (error) {
      console.error("Import history error:", error);
      toast.error("Unable to load import history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page]);

  const getStatus = (status) => {
    switch (status) {
      case "completed":
        return {
          label: "Completed",
          icon: CheckCircle2,
          style: "bg-emerald-50 text-emerald-700",
        };

      case "completed_with_errors":
        return {
          label: "Completed with errors",
          icon: AlertCircle,
          style: "bg-amber-50 text-amber-700",
        };

      case "failed":
        return {
          label: "Failed",
          icon: XCircle,
          style: "bg-red-50 text-red-700",
        };

      default:
        return {
          label: "Processing",
          icon: LoaderCircle,
          style: "bg-blue-50 text-blue-700",
        };
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
            <History size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Import History</h2>
            <p className="text-sm text-slate-500">
              Track your previous candidate imports.
            </p>
          </div>
        </div>

        <button
          onClick={fetchHistory}
          disabled={loading}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {/* Content */}
      <div className="overflow-x-auto">
        {loading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle className="animate-spin text-indigo-600" />
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center">
            <FileSpreadsheet size={36} className="mb-3 text-slate-300" />

            <h3 className="font-medium text-slate-700">
              No import history yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Your previous CSV imports will appear here.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Job</th>
                <th className="px-5 py-4">Total</th>
                <th className="px-5 py-4">Imported</th>
                <th className="px-5 py-4">Failed</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {history.map((item) => {
                const status = getStatus(item.status);
                const StatusIcon = status.icon;

                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">
                        {item.jobs?.title || "Unknown Job"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {item.filename || "CSV import"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {item.total_records}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-emerald-700">
                      {item.imported_records}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-red-600">
                      {item.failed_records}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${status.style}`}
                      >
                        <StatusIcon size={13} />
                        {status.label}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(item.created_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {!loading && totalPages > 0 && (
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((prev) => prev - 1)}
              disabled={page <= 1}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              onClick={() => setPage((prev) => prev + 1)}
              disabled={page >= totalPages}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default ImportHistory;
