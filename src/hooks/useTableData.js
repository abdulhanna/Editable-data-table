import { useCallback, useEffect, useState } from 'react';
import { fetchEmployees, resetEmployeeStore } from '../api/mockEmployeeApi';

/**
 * Loads employee data from the mock API with loading/error states.
 */
export function useTableData(rowCount = 10000, delayMs = 1200) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    resetEmployeeStore();
    try {
      const response = await fetchEmployees({ count: rowCount, delayMs });
      if (!response.success || !Array.isArray(response.data)) {
        throw new Error(response.message ?? 'Invalid API response');
      }
      setData(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [rowCount, delayMs]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    data,
    setData,
    loading,
    error,
    reload: load,
  };
}
