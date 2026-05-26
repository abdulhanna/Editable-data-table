import { memo, useCallback, useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
} from '@mui/material';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FilterAltOffIcon from '@mui/icons-material/FilterAltOff';
import RedoIcon from '@mui/icons-material/Redo';
import UndoIcon from '@mui/icons-material/Undo';
import ViewListIcon from '@mui/icons-material/ViewList';
import TableRowsIcon from '@mui/icons-material/TableRows';
import { useTableContext } from '../../context/TableContext';
import { exportToCSV } from '../../utils/exportCSV';

const FILTER_FIELDS = [
  { id: 'name', label: 'Name', type: 'text' },
  { id: 'email', label: 'Email', type: 'text' },
  { id: 'department', label: 'Department', type: 'text' },
  { id: 'status', label: 'Status', type: 'text' },
  { id: 'salary', label: 'Salary (min-max)', type: 'numeric' },
  { id: 'quantity', label: 'Quantity', type: 'numeric' },
];

const EXPORT_COLUMNS = ['id', 'name', 'email', 'department', 'salary', 'quantity', 'status'];

function ToolbarComponent() {
  const {
    rawFilters,
    setFilter,
    clearFilters,
    sortedData,
    unsavedCount,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo,
    viewMode,
    setViewMode,
    totalFiltered,
    loading,
  } = useTableContext();

  const handleExport = useCallback(() => {
    exportToCSV(sortedData, EXPORT_COLUMNS);
  }, [sortedData]);

  const activeFilterCount = useMemo(
    () => Object.values(rawFilters).filter((v) => v?.trim()).length,
    [rawFilters],
  );

  return (
    <Box sx={{ mb: 2 }}>
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent="space-between"
        sx={{ mb: 2 }}
      >
        <Box>
          <Box component="h1" sx={{ m: 0, typography: 'h5', fontWeight: 600 }}>
            Employee Data Grid
          </Box>
          <Box component="p" sx={{ m: 0, typography: 'body2', color: 'text.secondary' }}>
            {totalFiltered.toLocaleString()} records · Virtualized editing at scale
          </Box>
        </Box>

        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          {unsavedCount > 0 && (
            <Chip
              label={`${unsavedCount} unsaved`}
              color="warning"
              size="small"
              aria-live="polite"
            />
          )}
          <Tooltip title="Undo last save">
            <span>
              <Button
                size="small"
                startIcon={<UndoIcon />}
                onClick={handleUndo}
                disabled={!canUndo || loading}
              >
                Undo
              </Button>
            </span>
          </Tooltip>
          <Tooltip title="Redo">
            <span>
              <Button
                size="small"
                startIcon={<RedoIcon />}
                onClick={handleRedo}
                disabled={!canRedo || loading}
              >
                Redo
              </Button>
            </span>
          </Tooltip>
          <Button
            size="small"
            variant="outlined"
            startIcon={<FileDownloadIcon />}
            onClick={handleExport}
            disabled={loading || sortedData.length === 0}
          >
            Export CSV
          </Button>
        </Stack>
      </Stack>

      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', lg: 'center' }}
        sx={{ mb: 2 }}
      >
        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_, value) => value && setViewMode(value)}
          aria-label="View mode"
        >
          <ToggleButton value="virtual" aria-label="Virtual scroll">
            <TableRowsIcon sx={{ mr: 0.5 }} fontSize="small" />
            Virtual
          </ToggleButton>
          <ToggleButton value="pagination" aria-label="Paginated view">
            <ViewListIcon sx={{ mr: 0.5 }} fontSize="small" />
            Pagination
          </ToggleButton>
        </ToggleButtonGroup>

        <Button
          size="small"
          variant="text"
          startIcon={<FilterAltOffIcon />}
          onClick={clearFilters}
          disabled={activeFilterCount === 0}
        >
          Clear filters ({activeFilterCount})
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(6, 1fr)',
          },
          gap: 1.5,
        }}
      >
        {FILTER_FIELDS.map(({ id, label, type }) => (
          <TextField
            key={id}
            size="small"
            label={label}
            value={rawFilters[id] ?? ''}
            onChange={(e) => setFilter(id, e.target.value)}
            placeholder={type === 'numeric' ? 'e.g. 50000-100000' : 'Filter…'}
            inputProps={{ 'aria-label': `Filter by ${label}` }}
          />
        ))}
      </Box>

      {unsavedCount > 0 && (
        <Alert severity="warning" sx={{ mt: 2 }}>
          You have {unsavedCount} row(s) with unsaved changes. Save or cancel before leaving.
        </Alert>
      )}
    </Box>
  );
}

export const Toolbar = memo(ToolbarComponent);
