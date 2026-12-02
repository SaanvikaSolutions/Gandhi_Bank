import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams, type NavigateOptions } from "react-router-dom";

const routeFilters: Readonly<Record<string, readonly string[]>> = {
  "/admin/applicants": ["career", "status"],
  "/admin/careers": ["status"],
  "/admin/contacts": ["status"],
  "/admin/document-verification": ["section", "status", "q", "subject"],
  "/admin/loans": ["category"],
  "/admin/service-pages": ["category"],
};
const noFilters: readonly string[] = [];

function storageScope(path: string) {
  let account = "";
  try {
    const user = JSON.parse(sessionStorage.getItem("user") ?? "null");
    if (typeof user?.id === "string") account = user.id;
  } catch {
    // Filters can still be restored for the current browser tab.
  }
  return "admin-filters:" + encodeURIComponent(account) + ":" + path.replace(/\/+$/, "") + ":";
}

function read(key: string) {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function remember(key: string, value: string) {
  try {
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch {
    // Filters remain usable if browser storage is blocked.
  }
}

export function useAdminFilterValue<T extends string>(name: string, initial: T, choices?: readonly T[]) {
  const { pathname } = useLocation();
  const key = storageScope(pathname) + name;
  const [value, setValue] = useState<T>(() => {
    const saved = read(key);
    return saved !== null && (!choices || choices.some(choice => choice === saved)) ? saved as T : initial;
  });

  function update(next: T) {
    setValue(next);
    remember(key, next === initial ? "" : next);
  }

  return [value, update] as const;
}

function rememberParams(key: string, params: URLSearchParams, filters: readonly string[]) {
  const saved = new URLSearchParams();
  for (const field of filters) {
    const value = params.get(field);
    if (value) saved.set(field, value);
  }
  remember(key, saved.toString());
}

export function useAdminFilterParams() {
  const { pathname, search, key: locationKey } = useLocation();
  const [params, setParams] = useSearchParams();
  const path = pathname.replace(/\/+$/, "");
  const key = storageScope(path) + "query";
  const filters = routeFilters[path] ?? noFilters;
  const effective = useMemo(
    () => search ? params : new URLSearchParams(read(key) ?? ""),
    [key, locationKey, params, search],
  );

  useEffect(() => {
    if (search && filters.some(field => params.has(field))) rememberParams(key, params, filters);
  }, [key, filters, params, search]);

  const update = useCallback((next: URLSearchParams, options?: NavigateOptions) => {
    if (filters.some(field => next.get(field) !== effective.get(field))) rememberParams(key, next, filters);
    setParams(next, options);
  }, [effective, filters, key, setParams]);

  return [effective, update] as const;
}
