import { ArrowDown, ArrowUp, ArrowUpDown, Edit, Link2, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AdminDialog, AdminEmptyState, AdminLoading, AdminPageHeader, useAdminConfirm } from "./AdminPrimitives";
import { AdminCategoryIcon, AdminIconPicker } from "./AdminEditorTools";
import { useAdminRecords } from "./AdminRecords";

interface Category {
  _id: string;
  name: string;
  slug: string;
  icon?: string;
  order: number;
  isActive: boolean;
}
interface LinkedPage {
  _id: string;
  title: string;
  isActive: boolean;
  categoryId: { _id: string } | string | null;
}

type CategoryFields = { name?: string; icon?: string; order?: number; isActive?: boolean };
type OrderEntry = { _id: string; order: number };

export type AdminCategoryAPI = {
  listCategories: () => Promise<{ data: { data?: Category[] } }>;
  listPages: () => Promise<{ data: { data?: LinkedPage[] } }>;
  createCategory: (fields: CategoryFields) => Promise<unknown>;
  updateCategory: (id: string, fields: CategoryFields) => Promise<unknown>;
  deleteCategory: (id: string) => Promise<unknown>;
  saveOrder: (entries: OrderEntry[]) => Promise<{ data: { data: Category[] } }>;
};

export function AdminCategoryManager({ kind, pagesPath, api }: {
  kind: "loan" | "service"; pagesPath: string; api: AdminCategoryAPI;
}) {
  const heading = kind === "loan" ? "Loan Categories" : "Service Categories";
  const publicArea = kind === "loan" ? "loan catalog" : "services menu";
  const confirmAction = useAdminConfirm();
  const [categories, setCategories] = useState<Category[]>();
  const [linkedPages, setLinkedPages] = useState<LinkedPage[]>();
  const [loadFailed, setLoadFailed] = useState(false);
  const [pagesFailed, setPagesFailed] = useState(false);
  const [orderDraft, setOrderDraft] = useState<Category[]>();
  const [orderError, setOrderError] = useState("");
  const [editor, setEditor] = useState<{ category?: Category }>();
  const [deactivate, setDeactivate] = useState<Category>();
  const [busy, setBusy] = useState(false);

  function loadCategories() {
    setLoadFailed(false);
    return api.listCategories().then(({ data }) => {
      if (!Array.isArray(data.data)) throw new Error("Invalid categories");
      setCategories(data.data);
    }).catch(() => setLoadFailed(true));
  }

  function loadLinkedPages() {
    setPagesFailed(false);
    void api.listPages().then(({ data }) => {
      if (!Array.isArray(data.data)) throw new Error("Invalid linked pages");
      setLinkedPages(data.data);
    }).catch(() => setPagesFailed(true));
  }

  useEffect(() => {
    void loadCategories();
    loadLinkedPages();
  }, []);

  function pagesFor(id: string) {
    return linkedPages?.filter(page => (typeof page.categoryId === "object" ? page.categoryId?._id : page.categoryId) === id);
  }

  function remove(category: Category) {
    confirmAction({ name: category.name, action: async () => {
      await api.deleteCategory(category._id);
      setCategories(current => current?.filter(item => item._id !== category._id));
      toast.success("Category deleted.");
    } });
  }

  async function changeStatus(category: Category) {
    if (busy) return;
    setBusy(true);
    try {
      await api.updateCategory(category._id, { isActive: !category.isActive });
      await loadCategories();
      setDeactivate(undefined);
      toast.success(category.isActive ? "Category deactivated." : "Category activated.");
    } catch {
      toast.error("Could not update the category status.");
    } finally {
      setBusy(false);
    }
  }

  function move(index: number, offset: number) {
    setOrderDraft(current => {
      if (!current || !current[index + offset]) return current;
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
  }

  async function saveOrder() {
    if (!orderDraft || busy) return;
    setBusy(true);
    setOrderError("");
    try {
      const { data } = await api.saveOrder(orderDraft.map(({ _id, order }) => ({ _id, order: order ?? 0 })));
      setCategories(data.data);
      setOrderDraft(undefined);
      toast.success("Public category order saved.");
    } catch (error: any) {
      setOrderError(error.response?.data?.message || "Could not save the category order.");
      if (error.response?.status === 409) {
        setOrderDraft(undefined);
        await loadCategories();
      }
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { label: "Name", read: (item: Category) => item.name },
    { label: "Slug", read: (item: Category) => item.slug },
    { label: "Icon", read: (item: Category) => item.icon },
    { label: "Display order", read: (item: Category) => item.order },
    { label: kind === "loan" ? "Linked loans" : "Linked services", read: (item: Category) => pagesFor(item._id)?.length },
    { label: "Status", read: (item: Category) => item.isActive ? "Active" : "Inactive" },
  ];
  const list = useAdminRecords(categories ?? [], columns, { name: kind + "-categories", filter: columns[5] });
  const orderChanged = orderDraft?.some((item, index) => item._id !== categories?.[index]?._id);
  const publicOrder = orderDraft?.filter(category => category.isActive) ?? [];
  const affected = deactivate ? pagesFor(deactivate._id) : undefined;

  return <div className="admin-page">
    <AdminPageHeader title={heading} description={<p>Organise the categories shown in the public {publicArea}.</p>} actions={!orderDraft && <>
      <button type="button" className="admin-button admin-button-outline" disabled={loadFailed || (categories?.length ?? 0) < 2}
        onClick={() => { setOrderError(""); setOrderDraft(categories); }}><ArrowUpDown size={16} aria-hidden="true" /> Reorder categories</button>
      <button type="button" className="admin-button admin-button-primary" onClick={() => setEditor({})}><Plus size={17} aria-hidden="true" /> Add category</button>
    </>} />

    {loadFailed && <div className="admin-surface admin-dashboard-unavailable" role="alert">
      <span>Categories couldn’t load.</span><button type="button" className="admin-button admin-button-outline" onClick={() => void loadCategories()}>Retry</button>
    </div>}
    {orderError && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">{orderError}</p>}
    {orderDraft ? <div className="admin-category-order">
      <section className="admin-surface" aria-labelledby="category-order-heading">
        <h2 className="admin-panel-heading" id="category-order-heading">Reorder categories</h2>
        <ol className="admin-category-order-list">
          {orderDraft.map((category, index) => <li key={category._id}>
            <span><span className="admin-category-icon"><AdminCategoryIcon name={category.icon} iconOnly /></span> {category.name}
              {!category.isActive && <small>Inactive</small>}
            </span>
            <div className="admin-header-actions">
              <button type="button" className="admin-button admin-button-outline" aria-label={"Move " + category.name + " up"}
                disabled={busy || index === 0} onClick={() => move(index, -1)}><ArrowUp size={16} aria-hidden="true" /> Up</button>
              <button type="button" className="admin-button admin-button-outline" aria-label={"Move " + category.name + " down"}
                disabled={busy || index === orderDraft.length - 1} onClick={() => move(index, 1)}><ArrowDown size={16} aria-hidden="true" /> Down</button>
            </div>
          </li>)}
        </ol>
        <footer className="admin-header-actions border-t border-[var(--admin-border)] p-4">
          <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={() => { setOrderError(""); setOrderDraft(undefined); }}>Cancel</button>
          <button type="button" className="admin-button admin-button-primary" disabled={!orderChanged || busy} onClick={() => void saveOrder()}>{busy ? "Saving…" : "Save order"}</button>
        </footer>
      </section>
      <section className="admin-surface" aria-labelledby="category-preview-heading">
        <h2 className="admin-panel-heading" id="category-preview-heading">{kind === "loan" ? "Public catalog preview" : "Public menu preview"}</h2>
        {publicOrder.length ? <ol className="list-decimal space-y-2 py-4 pl-9 pr-4">{publicOrder.map(category => <li key={category._id}>{category.name}</li>)}</ol> :
          <AdminEmptyState>No active categories appear in the public {publicArea}.</AdminEmptyState>}
      </section>
    </div> : categories ? <section className="admin-surface admin-category-records" aria-label={heading}>
      {pagesFailed && <div className="admin-dashboard-unavailable" role="status">
        <span>Linked {kind} counts couldn’t load.</span><button type="button" className="admin-button admin-button-outline" onClick={loadLinkedPages}>Retry</button>
      </div>}
      {list.toolbar}
      {list.rows.length ? <table role="table" className="admin-table-cards admin-data-table admin-categories-table w-full">
        <thead role="rowgroup"><tr role="row">
          <th scope="col">Category</th><th scope="col">{columns[4].label}</th><th scope="col">Display order</th><th scope="col">Status</th><th scope="col">Actions</th>
        </tr></thead>
        <tbody role="rowgroup">{list.rows.map(category => {
          const pages = pagesFor(category._id);
          return <tr role="row" key={category._id}>
            <td role="cell"><div className="flex items-center gap-3">
              <span className="admin-category-icon"><AdminCategoryIcon name={category.icon} iconOnly /></span>
              <strong>{category.name}<small className="block font-normal text-[var(--admin-muted)]">{category.slug}</small></strong>
            </div></td>
            <td role="cell" data-label={columns[4].label}>{pages ? <Link className="admin-category-count" to={pagesPath + "?" + new URLSearchParams({ category: category._id })}>
              <Link2 size={15} aria-hidden="true" /> {pages.length} {kind}{pages.length !== 1 && "s"}
            </Link> : "Unavailable"}</td>
            <td role="cell" data-label="Display order">{category.order ?? 0}</td>
            <td role="cell" data-label="Status"><span className="admin-status" data-status={category.isActive ? "live" : "draft"}>{category.isActive ? "Active" : "Inactive"}</span></td>
            <td role="cell" data-label="Actions"><div className="admin-header-actions">
              <button type="button" className="admin-button admin-button-outline" aria-label={"Edit " + category.name}
                onClick={() => setEditor({ category })}><Edit size={15} aria-hidden="true" /> Edit</button>
              <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={() => category.isActive ? setDeactivate(category) : void changeStatus(category)}>
                {category.isActive ? "Deactivate" : "Activate"}
              </button>
              <button type="button" className="admin-button admin-button-outline" aria-label={"Delete " + category.name}
                onClick={() => remove(category)}><Trash2 size={15} aria-hidden="true" /></button>
            </div></td>
          </tr>;
        })}</tbody>
      </table> : <AdminEmptyState>{categories.length ? "No categories match your filters." : "No categories yet."}</AdminEmptyState>}
      {list.pagination}
    </section> : !loadFailed && <AdminLoading label="Loading categories" />}

    {editor && <CategoryEditor kind={kind} api={api} category={editor.category} nextOrder={Math.max(0, ...(categories ?? []).map(category => category.order ?? 0)) + 1} close={() => setEditor(undefined)}
      onSaved={() => { setEditor(undefined); void loadCategories(); }} />}
    {deactivate && <AdminDialog title={"Deactivate " + deactivate.name} busy={busy} onClose={() => setDeactivate(undefined)}>
      <div className="space-y-4 p-5">
        <h2 className="text-lg font-bold">Deactivate {deactivate.name}?</h2>
        <p className="text-sm">This category and its published {kind} pages will be hidden from the public website.</p>
        {affected ? affected.length ? <div>
          <p className="text-sm font-semibold">Linked {kind} pages ({affected.length})</p>
          <ul className="mt-2 max-h-48 list-disc space-y-1 overflow-y-auto pl-5 text-sm">
            {affected.map(page => <li key={page._id}>{page.title} · {page.isActive ? "Published" : "Draft"}</li>)}
          </ul>
        </div> : <p className="text-sm">This category has no linked {kind} pages.</p> :
          <p className="text-sm" role="status">{pagesFailed ? "Linked " + kind + " pages couldn’t load." : "Loading linked " + kind + " pages…"}</p>}
        <div className="admin-header-actions">
          {pagesFailed && <button type="button" className="admin-button admin-button-outline" onClick={loadLinkedPages}>Retry loading pages</button>}
          <button type="button" className="admin-button admin-button-outline" disabled={busy} onClick={() => setDeactivate(undefined)}>Cancel</button>
          <button type="button" className="admin-button admin-button-danger" disabled={busy || !affected}
            onClick={() => void changeStatus(deactivate)}>{busy ? "Deactivating…" : "Deactivate category"}</button>
        </div>
      </div>
    </AdminDialog>}
  </div>;
}

function CategoryEditor({ kind, api, category, nextOrder, close, onSaved }: {
  kind: "loan" | "service"; api: AdminCategoryAPI;
  category?: Category; nextOrder: number; close: () => void; onSaved: () => void;
}) {
  const initialIcon = category ? category.icon ?? "" : "Briefcase";
  const initialOrder = category ? category.order ?? 0 : nextOrder;
  const [name, setName] = useState(category?.name ?? "");
  const [icon, setIcon] = useState(initialIcon);
  const [order, setOrder] = useState(initialOrder);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const dirty = name !== (category?.name ?? "") || icon !== initialIcon
    || order !== initialOrder || !isActive;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      const fields = { name: name.trim(), icon, order };
      if (category) await api.updateCategory(category._id, fields);
      else await api.createCategory({ ...fields, isActive });
      toast.success(category ? "Category updated." : "Category added.");
      onSaved();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Could not save this category.");
    } finally {
      setSaving(false);
    }
  }

  const title = (category ? "Edit " : "Add ") + kind + " category";
  return <AdminDialog title={title} busy={saving} dirty={dirty} onClose={close} className="admin-editor-compact">
    {closeEditor => <form className="grid gap-4 p-5" onSubmit={save}>
      <h2 className="text-lg font-bold">{title}</h2>
      <label className="admin-field">Category name<input className="admin-control" required value={name} onChange={event => setName(event.target.value)} /></label>
      <label className="admin-field">Display order<input type="number" className="admin-control" min={0} required value={order} onChange={event => setOrder(Number(event.target.value))} /></label>
      <AdminIconPicker value={icon} onChange={setIcon} />
      {!category && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={isActive} onChange={event => setIsActive(event.target.checked)} /> Show on the public website</label>}
      <div className="admin-header-actions">
        <button type="button" className="admin-button admin-button-outline" disabled={saving} onClick={closeEditor}>Cancel</button>
        <button type="submit" className="admin-button admin-button-primary" disabled={saving || !name.trim()}>{saving ? "Saving…" : "Save category"}</button>
      </div>
    </form>}
  </AdminDialog>;
}
