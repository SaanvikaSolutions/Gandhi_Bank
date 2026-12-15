import { AdminRecentChanges } from "../../components/admin/AdminWorkflow";
import { AdminPageHeader } from "../../components/admin/AdminPrimitives";
import { useAdminLanguage } from "../../components/admin/AdminLanguage";

export function ActivityLog() {
  const { t } = useAdminLanguage();
  return <div className="admin-page">
    <AdminPageHeader title={t("Activity Log")} description={<p>{t("Review recent admin actions, who made them, and when.")}</p>} />
    <AdminRecentChanges />
  </div>;
}
