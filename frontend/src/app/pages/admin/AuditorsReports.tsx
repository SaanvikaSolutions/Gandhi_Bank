import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAuditorsReports, createAuditorsReport, deleteAuditorsReport } from "../../../services/auditorsReportService";
import { FileText, Trash2, ExternalLink, Calendar, PlusCircle, ShieldAlert } from "lucide-react";

export function AdminAuditorsReports() {
  const [year, setYear] = useState("");
  const [title, setTitle] = useState("Independent Auditor's Report");
  const [published, setPublished] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setFetchLoading(true);
      const res = await getAuditorsReports();
      setReports(res.data.data);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a PDF file");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("year", year);
      formData.append("title", title);
      formData.append("published", published);
      formData.append("file", file);

      await createAuditorsReport(formData);

      alert("Auditor Report Uploaded Successfully");
      setYear("");
      setTitle("Independent Auditor's Report");
      setPublished("");
      setFile(null);

      // Reset file input element manually
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = "";

      fetchReports();
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.message || "Upload Failed");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this Auditor Report?")) return;

    try {
      await deleteAuditorsReport(id);
      fetchReports();
      alert("Auditor Report deleted successfully");
    } catch (error) {
      console.error(error);
      alert("Delete failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Auditor Reports Management</h2>
        <Link className="mt-2 inline-block text-sm font-medium text-[#0A2342] underline underline-offset-4" to="/admin/document-verification?section=auditors-reports">Publish a blockchain-verified PDF</Link>
        <p className="text-gray-500 text-sm">Upload and manage statutory auditor reports and disclosures</p>
      </div>

      {/* Upload Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="bg-[#0A2342] px-6 py-4">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <PlusCircle size={20} />
            Upload New Auditor Report
          </h3>
        </div>

        <div className="p-6">
          <form onSubmit={handleUpload}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Financial Year</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. FY 2024-25"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Report Title</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Independent Auditor's Report"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Published Date</label>
                <input
                  type="text"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. 31 May 2025"
                  value={published}
                  onChange={(e) => setPublished(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Select PDF File</label>
                <input
                  id="file-upload"
                  type="file"
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className={`w-full md:w-auto py-2 px-8 rounded-lg font-bold text-white transition-all shadow-lg active:scale-95 ${
                  loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Uploading...
                  </span>
                ) : "Upload Report"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
          <h4 className="font-bold text-gray-700">Uploaded Auditor Reports</h4>
          {fetchLoading && <span className="text-xs text-blue-600 animate-pulse font-medium">Refreshing...</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Financial Year</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Report Title</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Published</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Size</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {reports.length > 0 ? (
                reports.map((report) => (
                  <tr key={report._id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-6 py-4 font-semibold text-gray-900">
                      {report.year}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-red-50 p-2 rounded-lg text-red-500">
                          <FileText size={18} />
                        </div>
                        <span className="text-gray-700 font-medium">{report.title}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} className="text-gray-400" />
                        {report.published}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                      {report.fileSize || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <a
                          href={report.fileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-bold text-sm bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          View PDF
                          <ExternalLink size={14} />
                        </a>

                        <button
                          onClick={() => handleDelete(report._id)}
                          className="inline-flex items-center gap-1.5 bg-red-50 text-red-600 hover:bg-red-100 font-bold text-sm px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Delete
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 md:py-20 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <ShieldAlert size={40} className="text-gray-300" />
                      <p className="text-lg font-medium">No auditor reports uploaded yet.</p>
                      <p className="text-xs text-gray-400">Add a report above to populate this page.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
