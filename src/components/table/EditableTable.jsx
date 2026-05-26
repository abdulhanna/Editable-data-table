import { memo, useCallback, useMemo } from 'react';
import {
  Box,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow as MuiHeaderRow,
  Paper,
  Typography,
  IconButton,
  Tooltip,
} from '@mui/material';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import { List } from 'react-window';
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useTableContext } from '../../context/TableContext';
import { TableRow } from './TableRow';
import { Pagination } from './Pagination';
import { Toolbar } from './Toolbar';

const ROW_HEIGHT = 52;
const LIST_HEIGHT = 520;

const COLUMNS_META = [
  { id: 'id', label: 'ID', sortable: true, width: 72 },
  { id: 'name', label: 'Name', sortable: true },
  { id: 'email', label: 'Email', sortable: true },
  { id: 'department', label: 'Department', sortable: true },
  { id: 'salary', label: 'Salary', sortable: true },
  { id: 'quantity', label: 'Qty', sortable: true },
  { id: 'status', label: 'Status', sortable: true },
  { id: 'actions', label: 'Actions', sortable: false, width: 140 },
];

const columnHelper = createColumnHelper();

/**
 * Shared virtual row — used for both scroll and paginated modes (O(visible) DOM nodes).
 */
const VirtualRow = memo(function VirtualRow({
  index,
  style,
  ariaAttributes,
  rows,
  edits,
  editedRowIds,
  hasRowChanges,
  updateDraft,
  saveRow,
  cancelRow,
  undoRowEdit,
}) {
  const row = rows[index];
  if (!row) return null;

  return (
    <Box style={style} {...ariaAttributes}>
      <TableRow
        row={row}
        rowEdit={edits[row.id]}
        style={{ height: ROW_HEIGHT, width: '100%' }}
        zebra={index % 2 === 1}
        isEdited={editedRowIds.has(row.id)}
        hasChanges={hasRowChanges(row.id)}
        onDraftChange={updateDraft}
        onSave={saveRow}
        onCancel={cancelRow}
        onUndoEdit={undoRowEdit}
      />
    </Box>
  );
});

function LoadingSkeleton() {
  return (
    <Box sx={{ p: 2 }}>
      <Skeleton variant="rectangular" height={48} sx={{ mb: 1, borderRadius: 1 }} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Skeleton key={i} variant="rectangular" height={ROW_HEIGHT - 4} sx={{ mb: 0.5, borderRadius: 0.5 }} />
      ))}
    </Box>
  );
}

function EmptyState() {
  return (
    <Box
      sx={{
        py: 8,
        textAlign: 'center',
        color: 'text.secondary',
      }}
    >
      <Typography variant="h6" gutterBottom>
        No rows match your filters
      </Typography>
      <Typography variant="body2">
        Adjust or clear filters to see employee records.
      </Typography>
    </Box>
  );
}

function EditableTableComponent() {
  const {
    displayData,
    loading,
    error,
    reload,
    sorting,
    toggleSort,
    edits,
    updateDraft,
    hasRowChanges,
    saveRow,
    cancelRow,
    undoRowEdit,
    editedRowIds,
    viewMode,
    isPagePending,
    pagination,
  } = useTableContext();

  const columns = useMemo(
    () =>
      COLUMNS_META.filter((c) => c.id !== 'actions').map((col) =>
        columnHelper.accessor(col.id, {
          id: col.id,
          header: col.label,
          enableSorting: col.sortable,
        }),
      ),
    [],
  );

  const table = useReactTable({
    data: displayData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
    state: { sorting },
  });

  const tableRows = useMemo(
    () => table.getRowModel().rows.map((r) => r.original),
    [table, displayData],
  );

  const getSortIcon = useCallback(
    (columnId) => {
      const sort = sorting.find((s) => s.id === columnId);
      if (!sort) return <UnfoldMoreIcon fontSize="inherit" />;
      return sort.desc ? (
        <ArrowDownwardIcon fontSize="inherit" />
      ) : (
        <ArrowUpwardIcon fontSize="inherit" />
      );
    },
    [sorting],
  );

  const rowProps = useMemo(
    () => ({
      rows: tableRows,
      edits,
      editedRowIds,
      hasRowChanges,
      updateDraft,
      saveRow,
      cancelRow,
      undoRowEdit,
    }),
    [tableRows, edits, editedRowIds, hasRowChanges, updateDraft, saveRow, cancelRow, undoRowEdit],
  );

  const listHeight =
    viewMode === 'pagination'
      ? Math.min(LIST_HEIGHT, tableRows.length * ROW_HEIGHT)
      : LIST_HEIGHT;

  if (loading) {
    return (
      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 2 }}>
        <Toolbar />
        <LoadingSkeleton />
      </Paper>
    );
  }

  if (error) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography color="error" gutterBottom>
          {error}
        </Typography>
        <Typography
          component="button"
          variant="body2"
          onClick={reload}
          sx={{ cursor: 'pointer', color: 'primary.main', border: 'none', bgcolor: 'transparent' }}
        >
          Retry loading
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Toolbar />

        <TableContainer sx={{ overflow: 'visible' }}>
          <Table component="div" stickyHeader size="small" aria-label="Employee data table">
            <TableHead component="div">
              <MuiHeaderRow
                component="div"
                sx={{
                  display: 'flex',
                  width: '100%',
                  bgcolor: 'grey.100',
                  position: 'sticky',
                  top: 0,
                  zIndex: 2,
                  borderBottom: 2,
                  borderColor: 'divider',
                }}
              >
                {COLUMNS_META.map((col) => (
                  <TableCell
                    key={col.id}
                    component="div"
                    sx={{
                      flex: col.width ? `0 0 ${col.width}px` : '1 1 140px',
                      minWidth: col.id === 'email' ? 200 : col.width ?? 120,
                      fontWeight: 600,
                      py: 1.5,
                      px: 1.5,
                      border: 'none',
                    }}
                  >
                    {col.sortable ? (
                      <Tooltip title="Click to sort; use multiple columns via repeated clicks">
                        <Box
                          component="button"
                          onClick={() => toggleSort(col.id)}
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            font: 'inherit',
                            fontWeight: 600,
                            color: 'text.primary',
                            p: 0,
                          }}
                          aria-label={`Sort by ${col.label}`}
                        >
                          {col.label}
                          <IconButton size="small" component="span" sx={{ p: 0 }}>
                            {getSortIcon(col.id)}
                          </IconButton>
                        </Box>
                      </Tooltip>
                    ) : (
                      col.label
                    )}
                  </TableCell>
                ))}
              </MuiHeaderRow>
            </TableHead>

            <TableBody
              component="div"
              sx={{
                opacity: isPagePending ? 0.55 : 1,
                transition: 'opacity 0.15s ease',
                pointerEvents: isPagePending ? 'none' : 'auto',
              }}
            >
              {displayData.length === 0 ? (
                <EmptyState />
              ) : (
                <List
                  key={
                    viewMode === 'pagination'
                      ? `page-${pagination.pageIndex}-${pagination.pageSize}`
                      : 'virtual'
                  }
                  rowCount={tableRows.length}
                  rowHeight={ROW_HEIGHT}
                  rowComponent={VirtualRow}
                  rowProps={rowProps}
                  overscanCount={6}
                  style={{ height: Math.max(listHeight, ROW_HEIGHT), width: '100%' }}
                />
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {viewMode === 'pagination' && <Pagination />}
      </Box>
    </Paper>
  );
}

export const EditableTable = memo(EditableTableComponent);
