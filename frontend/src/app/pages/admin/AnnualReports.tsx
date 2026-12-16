import { AdminDocumentArchive, type ArchiveConfig } from "../../components/admin/AdminDocumentArchive";
import { getAnnualReports, createAnnualReport, updateAnnualReport, deleteAnnualReport } from "../../../services/annualReportService";

const config: ArchiveConfig = {
  title: "Annual Reports",
  category: "annual-reports",
  publicPath: "/investor-info/annual-reports",
  load: getAnnualReports,
  upload: createAnnualReport,
  update: updateAnnualReport,
  remove: deleteAnnualReport,
};

export function AdminAnnualReports() {
  return <AdminDocumentArchive config={config} />;
}
