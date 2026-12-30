import { useEffect, useState } from "react";
import Pagination from "./Pagination";

export const PAGE_SIZE = 10;

// Each list owns its page. A changed filter must never request the previous
// page of a different result set, even for a single render.
export function useListPage(filters: object) {
  const key = JSON.stringify(filters);
  const [state, setState] = useState({ key, page: 1 });
  const page = key === state.key ? state.page : 1;
  useEffect(() => {
    if (key !== state.key) setState({ key, page: 1 });
  }, [key, state.key]);
  return { page, change: (page: number) => setState({ key, page }) };
}

export function ListPage({
  page,
  change,
  count,
}: ReturnType<typeof useListPage> & { count?: number }) {
  const total = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));
  useEffect(() => {
    if (count !== undefined && page > total) change(total);
  }, [page, count, total, change]);
  if (total < 2) return null;
  return (
    <Pagination
      compact
      currentPage={page}
      totalPages={total}
      onPageChange={change}
    />
  );
}
