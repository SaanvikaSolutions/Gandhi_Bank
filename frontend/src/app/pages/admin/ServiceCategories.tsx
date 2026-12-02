import { AdminCategoryManager, type AdminCategoryAPI } from "../../components/admin/AdminCategoryManager";
import { createCategory, deleteCategory, getCategories, reorderServiceCategories, updateCategory } from "../../../services/serviceCategoryService";
import { getServicePages } from "../../../services/servicePageService";

const api: AdminCategoryAPI = {
  listCategories: () => getCategories(true),
  listPages: () => getServicePages(undefined, true),
  createCategory,
  updateCategory,
  deleteCategory,
  saveOrder: reorderServiceCategories,
};

export function ServiceCategories() {
  return <AdminCategoryManager kind="service" pagesPath="/admin/service-pages" api={api} />;
}
