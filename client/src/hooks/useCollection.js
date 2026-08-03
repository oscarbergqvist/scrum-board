import { useCallback, useEffect, useState } from 'react';

// Generic fetch + poll + mutate hook shared by team members and backlog
// items, since both are plain CRUD collections that other clients on the
// LAN may be editing at the same time.
export function useCollection(resourceApi, { pollMs = 4000 } = {}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    try {
      const data = await resourceApi.list();
      setItems(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [resourceApi]);

  useEffect(() => {
    refetch();
    const interval = setInterval(refetch, pollMs);
    return () => clearInterval(interval);
  }, [refetch, pollMs]);

  const create = useCallback(
    async (data) => {
      const created = await resourceApi.create(data);
      await refetch();
      return created;
    },
    [resourceApi, refetch]
  );

  const update = useCallback(
    async (id, data) => {
      const updated = await resourceApi.update(id, data);
      await refetch();
      return updated;
    },
    [resourceApi, refetch]
  );

  const remove = useCallback(
    async (id) => {
      await resourceApi.remove(id);
      await refetch();
    },
    [resourceApi, refetch]
  );

  return { items, loading, error, create, update, remove, refetch };
}
