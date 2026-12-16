import { AdminDocumentArchive, type ArchiveConfig } from "../../components/admin/AdminDocumentArchive";
import { getDownloads, createDownload, updateDownload, deleteDownload } from "../../../services/downloadService";

const config: ArchiveConfig = {
  title: "Downloads",
  category: "download-forms",
  publicPath: "/investor-info/downloads",
  load: getDownloads,
  upload: createDownload,
  update: updateDownload,
  remove: deleteDownload,
};

export function AdminDownloads() {
  return <AdminDocumentArchive config={config} />;
}
