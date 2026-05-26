import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from 'react';
import { useTableData } from '../hooks/useTableData';
import { useUndoRedo } from '../hooks/useUndoRedo';
import { syncEmployeeStore } from '../api/mockEmployeeApi';
import { debounce, rowMatchesFilters } from '../utils/filters';

const TableContext = createContext(null);

const FILTER_TYPES = {
  name: 'text',
  email: 'text',
  department: 'text',
  status: 'text',
  salary: 'numeric',
  quantity: 'numeric',
};

const DEFAULT_PAGE_SIZE = 50;

export function TableProvider({ children }) {
  const { data: fetchedData, setData: setFetchedData, loading, error, reload } =
    useTableData(10000, 1500);

  const {
    state: data,
    setState: setData,
    pushState,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  } = useUndoRedo([]);

  useEffect(() => {
    if (fetchedData.length > 0) {
      resetHistory(fetchedData);
      setData(fetchedData);
    }
  }, [fetchedData, resetHistory, setData]);

  const [sorting, setSorting] = useState([]);
  const [rawFilters, setRawFilters] = useState({});
  const [debouncedFilters, setDebouncedFilters] = useState({});
  const [edits, setEdits] = useState({});
  const [viewMode, setViewMode] = useState('virtual');
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE });
  const [isPagePending, startPageTransition] = useTransition();

  const setPageIndex = useCallback((pageIndex) => {
    startPageTransition(() => {
      setPagination((prev) => ({ ...prev, pageIndex }));
    });
  }, []);

  const setPageSize = useCallback((pageSize) => {
    startPageTransition(() => {
      setPagination({ pageIndex: 0, pageSize });
    });
  }, []);

  const debouncedSetFilters = useRef(
    debounce((next) => setDebouncedFilters(next), 300),
  ).current;

  useEffect(() => {
    debouncedSetFilters(rawFilters);
  }, [rawFilters, debouncedSetFilters]);

  const setFilter = useCallback((columnId, value) => {
    setRawFilters((prev) => ({ ...prev, [columnId]: value }));
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }, []);

  const clearFilters = useCallback(() => {
    setRawFilters({});
    setDebouncedFilters({});
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  }, []);

  const getRowById = useCallback(
    (id) => data.find((row) => row.id === id),
    [data],
  );

  const getDraft = useCallback(
    (id) => {
      const base = getRowById(id);
      if (!base) return null;
      return { ...base, ...edits[id] };
    },
    [getRowById, edits],
  );

  const hasRowChanges = useCallback(
    (id) => {
      const draft = edits[id];
      if (!draft) return false;
      const original = getRowById(id);
      if (!original) return false;
      return Object.keys(draft).some((key) => draft[key] !== original[key]);
    },
    [edits, getRowById],
  );

  const updateDraft = useCallback((id, field, value) => {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: value },
    }));
  }, []);

  const saveRow = useCallback(
    (id) => {
      if (!hasRowChanges(id)) return;
      const draft = getDraft(id);
      if (!draft) return;

      const nextData = data.map((row) => (row.id === id ? { ...draft } : row));
      pushState(nextData);
      setData(nextData);
      setFetchedData(nextData);
      syncEmployeeStore(nextData);
      setEdits((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [data, getDraft, hasRowChanges, pushState, setFetchedData],
  );

  const cancelRow = useCallback((id) => {
    setEdits((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const undoRowEdit = useCallback(
    (id) => {
      cancelRow(id);
    },
    [cancelRow],
  );

  const handleUndo = useCallback(() => {
    const previous = undo();
    setData(previous);
    setFetchedData(previous);
    syncEmployeeStore(previous);
    setEdits({});
  }, [undo, setData, setFetchedData]);

  const handleRedo = useCallback(() => {
    const next = redo();
    setData(next);
    setFetchedData(next);
    syncEmployeeStore(next);
    setEdits({});
  }, [redo, setData, setFetchedData]);

  const filteredData = useMemo(() => {
    return data.filter((row) => rowMatchesFilters(row, debouncedFilters, FILTER_TYPES));
  }, [data, debouncedFilters]);

  const sortedData = useMemo(() => {
    if (!sorting.length) return filteredData;

    const sorted = [...filteredData];
    sorted.sort((a, b) => {
      for (const sort of sorting) {
        const { id, desc } = sort;
        const aVal = a[id];
        const bVal = b[id];

        if (aVal === bVal) continue;

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return desc ? bVal - aVal : aVal - bVal;
        }

        const aStr = String(aVal ?? '').toLowerCase();
        const bStr = String(bVal ?? '').toLowerCase();
        if (aStr < bStr) return desc ? 1 : -1;
        if (aStr > bStr) return desc ? -1 : 1;
      }
      return 0;
    });
    return sorted;
  }, [filteredData, sorting]);

  const paginatedData = useMemo(() => {
    if (viewMode !== 'pagination') return sortedData;
    const start = pagination.pageIndex * pagination.pageSize;
    return sortedData.slice(start, start + pagination.pageSize);
  }, [sortedData, viewMode, pagination]);

  const displayData = viewMode === 'pagination' ? paginatedData : sortedData;

  const unsavedCount = useMemo(
    () => Object.keys(edits).filter((id) => hasRowChanges(Number(id))).length,
    [edits, hasRowChanges],
  );

  const editedRowIds = useMemo(
    () => new Set(Object.keys(edits).filter((id) => hasRowChanges(Number(id))).map(Number)),
    [edits, hasRowChanges],
  );

  const toggleSort = useCallback((columnId) => {
    setSorting((prev) => {
      const existing = prev.find((s) => s.id === columnId);
      if (!existing) {
        return [...prev, { id: columnId, desc: false }];
      }
      if (!existing.desc) {
        return prev.map((s) => (s.id === columnId ? { ...s, desc: true } : s));
      }
      return prev.filter((s) => s.id !== columnId);
    });
  }, []);

  const value = useMemo(
    () => ({
      data,
      displayData,
      sortedData,
      filteredData,
      loading,
      error,
      reload,
      sorting,
      setSorting,
      toggleSort,
      rawFilters,
      debouncedFilters,
      setFilter,
      clearFilters,
      filterTypes: FILTER_TYPES,
      edits,
      updateDraft,
      getDraft,
      getRowById,
      hasRowChanges,
      saveRow,
      cancelRow,
      undoRowEdit,
      editedRowIds,
      unsavedCount,
      viewMode,
      setViewMode,
      pagination,
      setPagination,
      setPageIndex,
      setPageSize,
      isPagePending,
      totalFiltered: sortedData.length,
      canUndo,
      canRedo,
      handleUndo,
      handleRedo,
    }),
    [
      data,
      displayData,
      sortedData,
      filteredData,
      loading,
      error,
      reload,
      sorting,
      toggleSort,
      rawFilters,
      debouncedFilters,
      setFilter,
      clearFilters,
      edits,
      updateDraft,
      getDraft,
      getRowById,
      hasRowChanges,
      saveRow,
      cancelRow,
      undoRowEdit,
      editedRowIds,
      unsavedCount,
      viewMode,
      pagination,
      setPageIndex,
      setPageSize,
      isPagePending,
      canUndo,
      canRedo,
      handleUndo,
      handleRedo,
    ],
  );

  return <TableContext.Provider value={value}>{children}</TableContext.Provider>;
}

export function useTableContext() {
  const ctx = useContext(TableContext);
  if (!ctx) {
    throw new Error('useTableContext must be used within TableProvider');
  }
  return ctx;
}
