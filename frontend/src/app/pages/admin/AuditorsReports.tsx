import { AdminDocumentArchive, type ArchiveConfig } from "../../components/admin/AdminDocumentArchive";
import { getAuditorsReports, createAuditorsReport, deleteAuditorsReport } from "../../../services/auditorsReportService";

const config: ArchiveConfig = {
  title: "Auditor’s Reports",
  category: "auditors-reports",
  publicPath: "/auditors-report",
  load: getAuditorsReports,
  upload: createAuditorsReport,
  remove: deleteAuditorsReport,
};

export function AdminAuditorsReports() {
  return <AdminDocumentArchive config={config} />;
}
