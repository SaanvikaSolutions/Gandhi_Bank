import { AdminCategoryManager, type AdminCategoryAPI } from "../../components/admin/AdminCategoryManager";
import { createCategory, deleteCategory, getCategories, reorderLoanCategories, updateCategory } from "../../../services/loanCategoryService";
import { getLoans } from "../../../services/loanService";

const api: AdminCategoryAPI = {
  listCategories: () => getCategories(true),
  listPages: () => getLoans(undefined, true),
  createCategory,
  updateCategory,
  deleteCategory,
  saveOrder: reorderLoanCategories,
};

export function LoanCategories() {
  return <AdminCategoryManager kind="loan" pagesPath="/admin/loans" api={api} />;
}
