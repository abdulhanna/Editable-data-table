import { memo, useMemo } from 'react';
import { Box, IconButton, Stack, TableCell, TableRow as MuiTableRow, Tooltip } from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import { EditableCell } from './EditableCell';

const EDITABLE_COLUMNS = [
  { id: 'name', type: 'text' },
  { id: 'email', type: 'text' },
  { id: 'department', type: 'text' },
  { id: 'salary', type: 'number' },
  { id: 'quantity', type: 'number' },
  { id: 'status', type: 'text' },
];

const READ_ONLY_COLUMNS = ['id'];

/**
 * Virtualized table row — React.memo prevents rerenders when sibling rows update.
 */
function TableRowComponent({
  row,
  rowEdit,
  style,
  isEdited,
  hasChanges,
  onDraftChange,
  onSave,
  onCancel,
  onUndoEdit,
  zebra,
}) {
  const cells = useMemo(() => {
    const allColumns = [...READ_ONLY_COLUMNS, ...EDITABLE_COLUMNS.map((c) => c.id)];
    return allColumns;
  }, []);

  const getCellValue = (columnId) => rowEdit?.[columnId] ?? row[columnId] ?? '';

  return (
    <MuiTableRow
      component="div"
      style={style}
      hover
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        bgcolor: isEdited
          ? 'warning.light'
          : zebra
            ? 'action.hover'
            : 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        '&:hover': { bgcolor: isEdited ? 'warning.light' : 'action.selected' },
        transition: 'background-color 0.15s ease',
      }}
    >
      {cells.map((columnId) => {
        const editable = EDITABLE_COLUMNS.find((c) => c.id === columnId);
        const value = getCellValue(columnId);

        return (
          <TableCell
            key={columnId}
            component="div"
            sx={{
              flex: columnId === 'id' ? '0 0 72px' : '1 1 140px',
              minWidth: columnId === 'email' ? 200 : 120,
              py: 1,
              px: 1.5,
              border: 'none',
            }}
          >
            {editable ? (
              <EditableCell
                rowId={row.id}
                columnId={columnId}
                value={value}
                type={editable.type}
                onChange={onDraftChange}
              />
            ) : (
              <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}>
                {value}
              </Box>
            )}
          </TableCell>
        );
      })}
      <TableCell
        component="div"
        sx={{ flex: '0 0 140px', border: 'none', py: 0.5 }}
      >
        <Stack direction="row" spacing={0.25} justifyContent="flex-end">
          <Tooltip title="Save changes">
            <span>
              <IconButton
                size="small"
                color="primary"
                onClick={() => onSave(row.id)}
                disabled={!hasChanges}
                aria-label={`Save row ${row.id}`}
              >
                <SaveIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Cancel edits">
            <span>
              <IconButton
                size="small"
                onClick={() => onCancel(row.id)}
                disabled={!hasChanges}
                aria-label={`Cancel edits for row ${row.id}`}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="Revert draft">
            <span>
              <IconButton
                size="small"
                onClick={() => onUndoEdit(row.id)}
                disabled={!hasChanges}
                aria-label={`Undo draft for row ${row.id}`}
              >
                <UndoIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </TableCell>
    </MuiTableRow>
  );
}

export const TableRow = memo(TableRowComponent);
