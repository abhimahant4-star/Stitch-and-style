"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/client-api";
import type { Paginated } from "@/types";
import { useDebounce } from "./useDebounce";

/** Fetches a paginated, searchable, filterable admin list from an API endpoint. */
export function useAdminList<T>(endpoint: string, pageSize = 10) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [course, setCourse] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<T> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const debouncedSearch = useDebounce(search);

  useEffect(() => setPage(1), [debouncedSearch, status, course]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (status) params.set("status", status);
    if (course) params.set("course", course);
    setLoading(true);
    setError(null);
    apiFetch<Paginated<T>>(`${endpoint}?${params}`, { signal: controller.signal })
      .then((d) => {
        setData(d);
        if (d.items.length === 0 && page > 1) setPage(page - 1);
      })
      .catch((e: Error) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [endpoint, page, pageSize, debouncedSearch, status, course, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, loading, error, search, setSearch, status, setStatus, course, setCourse, page, setPage, reload };
}
