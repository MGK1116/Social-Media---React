import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../api/client";


export default function usePaged(fetcher, deps = [], limit = 10) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState("");
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError("");
    try {
      const list = await fetcherRef.current({ page: p, limit });
      setItems((prev) => (p === 1 ? list : [...prev, ...list.filter((n) => !prev.some((o) => o.id === n.id))]));
      setPage(p);
      setHasMore(list.length >= limit);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    load(1);
  }, [load, ...deps]);

  return { items, setItems, loading, error, hasMore, loadMore: () => load(page + 1), reload: () => load(1) };
}
