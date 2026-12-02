import { useAdminFilterValue } from "./AdminFilterState";
import { useState, type ReactNode } from "react";
import { Download } from "lucide-react";

export type RecordColumn<T> = { label: string; read: (record: T) => string | number | undefined | null };
const collator = new Intl.Collator("en-IN", { numeric: true, sensitivity: "base" });
const pageSize = 10;

export function AdminStatusFilters({ label, choices, selected, onChange }: {
  label: string;
  choices: { value: string; label: string; count: number }[];
  selected: string;
  onChange: (value: string) => void;
}) {
  return <div className="admin-header-actions admin-queue-filters" role="group" aria-label={label}>
    {choices.map(choice => <button key={choice.value} type="button" className="admin-button admin-button-outline admin-queue-filter"
      aria-pressed={selected === choice.value} onClick={() => onChange(choice.value)}>
      {choice.label} <span className="text-xs">{choice.count}</span>
    </button>)}
  </div>;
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
  const [search, setSearch] = useAdminFilterValue<string>(options.name + ":search", "");
  const [filter, setFilter] = useAdminFilterValue<string>(options.name + ":filter", "");
  const [sort, setSort] = useAdminFilterValue<string>(options.name + ":sort", "");
  const [page, setPage] = useState(1);
  const filterColumn = options.filter;
  const match = search.trim().toLowerCase();
  const choices = filterColumn ? Array.from(new Set(records.map(row => String(filterColumn.read(row) ?? "")))).filter(Boolean).sort(collator.compare) : [];
  const filtered = records.filter(row =>
    (!filter || !filterColumn || String(filterColumn.read(row) ?? "") === filter) &&
    (!match || columns.some(column => String(column.read(row) ?? "").toLowerCase().includes(match)))
  );
  if (sort) {
    const [label, order] = sort.split(":");
    const column = columns.find(column => column.label === label);
    if (column) filtered.sort((left, right) => (order === "desc" ? -1 : 1) *
      collator.compare(String(column.read(left) ?? ""), String(column.read(right) ?? "")));
  }
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const rows = filtered.slice(start, start + pageSize);

  const toolbar = <div className="admin-record-tools" aria-label={options.name + " list controls"}>
    {options.search !== false && <label className="admin-field">{options.searchLabel ?? "Search records"}
      <input className="admin-control" type="search" value={search} onChange={event => { setSearch(event.target.value); setPage(1); }} />
    </label>}
    {options.filters?.(() => setPage(1))}
    {filterColumn && <label className="admin-field">{filterColumn.label}
      <select className="admin-control" value={filter} onChange={event => { setFilter(event.target.value); setPage(1); }}>
        <option value="">All</option>
        {filter && !choices.includes(filter) && <option value={filter}>{filter}</option>}
        {choices.map(value => <option key={value}>{value}</option>)}
      </select>
    </label>}
    <label className="admin-field">Sort by<select className="admin-control" value={sort} onChange={event => { setSort(event.target.value); setPage(1); }}>
      {options.sortChoices ? options.sortChoices.map(choice => <option key={choice.value} value={choice.value}>{choice.label}</option>) : <>
      <option value="">Default order</option>
      {columns.flatMap(column => ["asc", "desc"].map(direction => <option key={column.label + direction} value={column.label + ":" + direction}>
        {column.label} ({direction === "asc" ? "ascending" : "descending"})
      </option>))}
      </>}
    </select></label>
    {options.export !== false && <button type="button" className="admin-button admin-button-outline" disabled={!filtered.length} onClick={() => exportRecords(options.name, filtered, columns)}>
      <Download size={16} aria-hidden="true" /> Export CSV
    </button>}
  </div>;
  const pagination = pages > 1 ? <nav className="admin-pagination" aria-label={options.name + " pagination"}>
    <p role="status">Showing {start + 1}–{start + rows.length} of {filtered.length}</p>
    <button type="button" className="admin-button admin-button-outline" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
    <button type="button" className="admin-button admin-button-outline" disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next</button>
  </nav> : null;

  return { rows, toolbar, pagination, resetPage: () => setPage(1) };
}
