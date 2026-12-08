export type ListParams = { search?: string; status?: string; course?: string; page?: number; pageSize?: number };

export function parseListParams(url: string): ListParams {
  const sp = new URL(url).searchParams;
  const page = Math.max(1, Number.parseInt(sp.get("page") ?? "1", 10) || 1);
  const pageSize = Math.min(100, Math.max(1, Number.parseInt(sp.get("pageSize") ?? "10", 10) || 10));
  return {
    search: sp.get("search")?.trim().slice(0, 100) || undefined,
    status: sp.get("status")?.trim() || undefined,
    course: sp.get("course")?.trim().slice(0, 150) || undefined,
    page,
    pageSize,
  };
}

export function pageMeta(total: number, page: number, pageSize: number) {
  return { total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
