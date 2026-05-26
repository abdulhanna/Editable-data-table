/**
 * Text filter: case-insensitive substring match.
 * @param {string} value - Cell value
 * @param {string} filter - User filter input
 */
export function matchesTextFilter(value, filter) {
  if (!filter?.trim()) return true;
  const normalized = String(value ?? '').toLowerCase();
  return normalized.includes(filter.trim().toLowerCase());
}

/**
 * Numeric filter supports min/max range via "min-max" or single bound.
 * Examples: "50000", "50000-", "-100000", "50000-100000"
 * @param {number} value
 * @param {string} filter
 */
export function matchesNumericFilter(value, filter) {
  if (!filter?.trim()) return true;
  const num = Number(value);
  if (Number.isNaN(num)) return false;

  const trimmed = filter.trim();
  if (trimmed.includes('-')) {
    const [minPart, maxPart] = trimmed.split('-').map((s) => s.trim());
    const min = minPart ? Number(minPart) : -Infinity;
    const max = maxPart ? Number(maxPart) : Infinity;
    if (Number.isNaN(min) || Number.isNaN(max)) return true;
    return num >= min && num <= max;
  }

  const bound = Number(trimmed);
  if (Number.isNaN(bound)) return true;
  return num >= bound;
}

/**
 * Applies global column filters to a row (used before TanStack or standalone).
 * @param {Record<string, unknown>} row
 * @param {Record<string, string>} filters - columnId -> filter value
 * @param {Record<string, 'text' | 'numeric'>} filterTypes
 */
export function rowMatchesFilters(row, filters, filterTypes) {
  return Object.entries(filters).every(([columnId, filterValue]) => {
    if (!filterValue?.trim()) return true;
    const type = filterTypes[columnId] ?? 'text';
    const cellValue = row[columnId];
    return type === 'numeric'
      ? matchesNumericFilter(cellValue, filterValue)
      : matchesTextFilter(cellValue, filterValue);
  });
}

/**
 * Debounce utility for filter inputs (performance: avoids re-filtering on every keystroke).
 * @param {(...args: unknown[]) => void} fn
 * @param {number} waitMs
 */
export function debounce(fn, waitMs = 300) {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), waitMs);
  };
}
