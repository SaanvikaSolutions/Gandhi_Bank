import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useAdminFilterValue } from "./AdminFilterState";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Download } from "lucide-react";

export type RecordColumn<T> = { label: string; read: (record: T) => string | number | undefined | null };
const collator = new Intl.Collator("en-IN", { numeric: true, sensitivity: "base" });
const pageSize = 10;

export function AdminRowLabel({ number, children }: { number: number; children: ReactNode }) {
  return <div className="admin-numbered-row-label">
    <span className="admin-row-number"><span className="sr-only"><AdminText text={"Row"} /> </span>{number}</span>
    <div>{children}</div>
  </div>;
}

export function useAdminPagination<T>(records: T[], label: string, scope = "") {
  const { t } = useAdminLanguage();
  const [selection, setSelection] = useState({ scope, page: 1 });
  const pages = Math.max(1, Math.ceil(records.length / pageSize));
  const currentPage = selection.scope === scope ? Math.min(selection.page, pages) : 1;
  const start = (currentPage - 1) * pageSize;
  const rows = records.slice(start, start + pageSize);
  const goToPage = (page: number) => setSelection({ scope, page });
  useEffect(() => {
    setSelection(current => current.scope === scope ? current : { scope, page: 1 });
  }, [scope]);
  const pagination = pages > 1 ? <nav className="admin-pagination" aria-label={label + " pagination"}>
    <p role="status">{t("Showing {first}–{last} of {total}")
      .replace("{first}", String(start + 1)).replace("{last}", String(start + rows.length)).replace("{total}", String(records.length))}</p>
    <button type="button" className="admin-button admin-button-outline" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>{t("Previous")}</button>
    <span>{t("Page {current} of {total}").replace("{current}", String(currentPage)).replace("{total}", String(pages))}</span>
    <button type="button" className="admin-button admin-button-outline" disabled={currentPage === pages} onClick={() => goToPage(currentPage + 1)}>{t("Next")}</button>
  </nav> : null;

  return { rows, start, pagination, resetPage: () => goToPage(1), showIndex: (index: number) => goToPage(Math.floor(index / pageSize) + 1) };
}

export function AdminListFilter<T extends string>({ label, choices, selected, onChange }: {
  label: string;
  choices: { value: T; label: string }[];
  selected: T;
  onChange: (value: T) => void;
}) {
  const { t } = useAdminLanguage();
  if (choices.length < 2) return null;

  return <label className="admin-field">{t(label)}
    <select className="admin-control" value={selected} onChange={event => onChange(event.target.value as T)}>
      {choices.map(({ value, label: option }) => <option key={value} value={value}>{t(option)}</option>)}
    </select>
  </label>;
}

function csvCell(value: unknown) {
  const raw = value == null ? "" : String(value);
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replace(/"/g, '""') + '"';
}

function exportRecords<T>(filename: string, records: T[], columns: RecordColumn<T>[]) {
  const lines = [columns.map(column => csvCell(column.label)).join(","),
    ...records.map(row => columns.map(column => csvCell(column.read(row))).join(","))];
  const url = URL.createObjectURL(new Blob(["\uFEFF", lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.download = filename + ".csv";
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function useAdminRecords<T>(records: T[], columns: RecordColumn<T>[], options: {
  name: string;
  filter?: RecordColumn<T>;
  search?: boolean;
  searchLabel?: string;
  filters?: (resetPage: () => void) => ReactNode;
  sortChoices?: { label: string; value: string }[];
  export?: boolean;
}) {
  const { t } = useAdminLanguage();
  const [search, setSearch] = useAdminFilterValue<string>(options.name + ":search", "");
  const [filter, setFilter] = useAdminFilterValue<string>(options.name + ":filter", "");
  const [sort, setSort] = useAdminFilterValue<string>(options.name + ":sort", "");
  const [sortLabel, sortDirection] = sort.split(":");
  const sortColumn = columns.find(column => column.label === sortLabel);
  const descending = sortDirection === "desc";
  const filterColumn = options.filter;
  const match = search.trim().toLowerCase();
  const choices = filterColumn ? Array.from(new Set(records.map(row => String(filterColumn.read(row) ?? "")))).filter(Boolean).sort(collator.compare) : [];
  const filtered = records.filter(row =>
    (!filter || !filterColumn || String(filterColumn.read(row) ?? "") === filter) &&
    (!match || columns.some(column => String(column.read(row) ?? "").toLowerCase().includes(match)))
  );
  if (sortColumn) filtered.sort((left, right) => (descending ? -1 : 1) *
    collator.compare(String(sortColumn.read(left) ?? ""), String(sortColumn.read(right) ?? "")));
  const list = useAdminPagination(filtered, options.name);

  const toolbar = <div className="admin-record-tools" aria-label={options.name + " list controls"}>
    {options.search !== false && <label className="admin-field">{t(options.searchLabel ?? "Search records")}
      <input className="admin-control" type="search" value={search} onChange={event => { setSearch(event.target.value); list.resetPage(); }} />
    </label>}
    {options.filters?.(list.resetPage)}
    {filterColumn && (choices.length > 0 || filter) && <label className="admin-field">{t(filterColumn.label)}
      <select className="admin-control" value={filter} onChange={event => { setFilter(event.target.value); list.resetPage(); }}>
        <option value=""><AdminText text={"All"} /></option>
        {filter && !choices.includes(filter) && <option value={filter}>{filter}</option>}
        {choices.map(value => <option key={value} value={value}>{t(value)}</option>)}
      </select>
    </label>}
    <div className="admin-sort-control">
      <label className="admin-field"><AdminText text={"Sort by"} />
        <select className="admin-control" value={options.sortChoices ? sort : sortColumn?.label ?? ""}
          onChange={event => {
            const value = event.target.value;
            setSort(options.sortChoices || !value ? value : value + ":asc");
            list.resetPage();
          }}>
          {options.sortChoices ? options.sortChoices.map(choice => <option key={choice.value} value={choice.value}>{t(choice.label)}</option>) : <>
            <option value=""><AdminText text={"Default order"} /></option>
            {columns.map(column => <option key={column.label} value={column.label}>{t(column.label)}</option>)}
          </>}
        </select>
      </label>
      {!options.sortChoices && sortColumn && <button type="button" className="admin-icon-button admin-record-icon"
        aria-label="Descending sort order" aria-pressed={descending}
        title={descending ? "Descending order. Switch to ascending." : "Ascending order. Switch to descending."}
        onClick={() => { setSort(sortColumn.label + (descending ? ":asc" : ":desc")); list.resetPage(); }}>
        {descending ? <ArrowDown size={17} aria-hidden="true" /> : <ArrowUp size={17} aria-hidden="true" />}
      </button>}
    </div>
    {options.export !== false && <button type="button" className="admin-button admin-button-outline" disabled={!filtered.length} onClick={() => exportRecords(options.name, filtered, columns)}>
      <Download size={16} aria-hidden="true" /> <AdminText text={"Export CSV"} />
    </button>}
  </div>;
  return { ...list, toolbar };
}
