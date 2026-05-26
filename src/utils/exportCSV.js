/**
 * Escapes CSV field values per RFC 4180.
 * @param {unknown} value
 */
function escapeCSVField(value) {
  const str = value == null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports rows to CSV and triggers browser download.
 * @param {Record<string, unknown>[]} rows
 * @param {string[]} columns - Column keys in export order
 * @param {string} filename
 */
export function exportToCSV(rows, columns, filename = 'employees-export.csv') {
  const header = columns.map(escapeCSVField).join(',');
  const body = rows
    .map((row) => columns.map((col) => escapeCSVField(row[col])).join(','))
    .join('\n');

  const csv = `${header}\n${body}`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.setAttribute('aria-hidden', 'true');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
