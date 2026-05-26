import { useCallback, useState } from 'react';

const MAX_HISTORY = 50;

/**
 * Undo/redo stack for table data snapshots.
 * Performance: capped history prevents unbounded memory use with 10k-row arrays.
 */
export function useUndoRedo(initialState) {
  const [present, setPresent] = useState(initialState);
  const [past, setPast] = useState([]);
  const [future, setFuture] = useState([]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const pushState = useCallback((nextState) => {
    setPast((prev) => [...prev.slice(-(MAX_HISTORY - 1)), present]);
    setFuture([]);
    setPresent(nextState);
  }, [present]);

  const setState = useCallback((nextState) => {
    setPresent(nextState);
  }, []);

  const undo = useCallback(() => {
    if (past.length === 0) return present;
    const previous = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [present, ...f]);
    setPresent(previous);
    return previous;
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return present;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p, present]);
    setPresent(next);
    return next;
  }, [future, present]);

  const resetHistory = useCallback((state) => {
    setPast([]);
    setFuture([]);
    setPresent(state);
  }, []);

  return {
    state: present,
    setState,
    pushState,
    undo,
    redo,
    canUndo,
    canRedo,
    resetHistory,
  };
}
