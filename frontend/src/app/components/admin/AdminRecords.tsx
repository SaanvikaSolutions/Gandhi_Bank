import { AdminText, useAdminLanguage } from "./AdminLanguage";
import { useAdminFilterValue } from "./AdminFilterState";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Download, X } from "lucide-react";

export type RecordColumn<T> = { label: string; read: (record: T) => string | number | undefined | null };
const collator = new Intl.Collator("en-IN", { numeric: true, sensitivity: "base" });
const pageSizes = [10, 25, 50] as const;

export function openAdminRecordRow(event: MouseEvent<HTMLTableRowElement>, open: () => void) {
  const target = event.target;
  if (target instanceof Element && event.currentTarget.contains(target) &&
      !target.closest("button, a, input, select, textarea, label, .admin-selection-cell, .admin-queue-actions")) {
    open();
  }
}

export function AdminRowLabel({ number, children }: { number: number; children: ReactNode }) {
  return <div className="admin-numbered-row-label">
    <span className="admin-row-number"><span className="sr-only"><AdminText text={"Row"} /> </span>{number}</span>
    <div>{children}</div>
  </div>;
}

export function useAdminPagination<T>(records: T[], label: string, scope = "") {
  const { t } = useAdminLanguage();
  const [size, setSize] = useAdminFilterValue(label + ":page-size", "10", pageSizes.map(String));
  const pageSize = Number(size);
  const [selection, setSelection] = useState({ scope, page: 1 });
  const pages = Math.max(1, Math.ceil(records.length / pageSize));
  const currentPage = selection.scope === scope ? Math.min(selection.page, pages) : 1;
  const start = (currentPage - 1) * pageSize;
  const rows = records.slice(start, start + pageSize);
  const goToPage = (page: number) => setSelection({ scope, page });
  useEffect(() => {
    setSelection(current => current.scope === scope ? current : { scope, page: 1 });
  }, [scope]);
  const pagination = (records.length > 10 || size !== "10") ? <nav className="admin-pagination" aria-label={t("{table} pagination", { table: t(label) })}>
    <label className="admin-page-size">{t("Rows per page")}
      <select className="admin-control" value={size} onChange={event => {
        setSize(event.target.value);
        goToPage(1);
      }}>
        {pageSizes.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </label>
    {records.length > 0 && <p role="status">{t("Showing {first}–{last} of {total}", { first: start + 1, last: start + rows.length, total: records.length })}</p>}
    {pages > 1 && <>
      <button type="button" className="admin-button admin-button-outline" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)}>{t("Previous")}</button>
      <span>{t("Page {current} of {total}", { current: currentPage, total: pages })}</span>
      <button type="button" className="admin-button admin-button-outline" disabled={currentPage === pages} onClick={() => goToPage(currentPage + 1)}>{t("Next")}</button>
    </>}
  </nav> : null;

  return { rows, start, pagination, resetPage: () => goToPage(1), showIndex: (index: number) => goToPage(Math.floor(index / pageSize) + 1) };
}

export type ActiveAdminFilter = { label: string; value: string; remove: () => void };

export function AdminFilterChips({ filters, clear }: { filters: ActiveAdminFilter[]; clear: () => void }) {
  const { t } = useAdminLanguage();
  const active = filters.filter(filter => filter.value);
  if (!active.length) return null;
  return <div className="admin-active-filters" aria-label={t("Active filters")} role="group">
    {active.map(({ label, value, remove }) => <button type="button" key={label}
      aria-label={t("Remove {filter} filter", { filter: t(label) })} onClick={remove}>
      <span>{t(label)} · {value}</span><X size={14} aria-hidden="true" />
    </button>)}
    <button type="button" className="admin-clear-filters" onClick={clear}>{t("Clear filters")}</button>
  </div>;
}

export function AdminSortHeader({ label, direction, toggle, className }: {
  label: string; direction?: "asc" | "desc"; toggle: () => void; className?: string;
}) {
  const { t } = useAdminLanguage();
  const Icon = direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ArrowUpDown;
  return <th scope="col" className={className}
    aria-sort={direction === "asc" ? "ascending" : direction === "desc" ? "descending" : undefined}>
    <button type="button" className="admin-sort-heading" onClick={toggle}>{t(label)} <Icon size={13} aria-hidden="true" /></button>
  </th>;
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
  activeFilters?: ActiveAdminFilter[];
  clearExtraFilters?: () => void;
  sortChoices?: { label: string; value: string }[];
  export?: boolean;
  pageScope?: string;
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
  const list = useAdminPagination(filtered, options.name, options.pageScope ?? options.name);

  const resetSort = (value: string) => { setSort(value); list.resetPage(); };
  const activeFilters: ActiveAdminFilter[] = [
    { label: options.searchLabel ?? "Search records", value: options.search === false ? "" : search, remove: () => setSearch("") },
    { label: filterColumn?.label ?? "Filter", value: filterColumn ? t(filter) : "", remove: () => setFilter("") },
    ...(options.activeFilters ?? []),
    { label: "Sort by", value: sortColumn ? t(sortColumn.label) + " · " + t(descending ? "Descending" : "Ascending") : "", remove: () => setSort("") },
  ];
  const toolbar = <><div className="admin-record-tools" aria-label={options.name + " list controls"}>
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
  </div>
    <AdminFilterChips filters={activeFilters.map(entry => ({ ...entry, remove: () => { entry.remove(); list.resetPage(); } }))}
      clear={() => {
        setSearch("");
        setFilter("");
        resetSort("");
        options.clearExtraFilters?.();
      }} />
  </>;
  function header(label: string, className?: string, displayLabel = label) {
    if (!columns.some(column => column.label === label)) return <th scope="col" className={className}>{t(displayLabel)}</th>;
    const direction = sortColumn?.label === label ? (descending ? "desc" : "asc") : undefined;
    return <AdminSortHeader label={displayLabel} direction={direction} className={className}
      toggle={() => resetSort(label + (direction === "asc" ? ":desc" : ":asc"))} />;
  }
  return { ...list, toolbar, header };
}
