import { memo, useCallback } from 'react';
import { MenuItem, TextField } from '@mui/material';

const STATUS_OPTIONS = ['Active', 'On Leave', 'Remote', 'Contract', 'Inactive'];

/**
 * Memoized inline editor — only re-renders when its row draft or type changes.
 */
function EditableCellComponent({
  rowId,
  columnId,
  value,
  type = 'text',
  onChange,
  disabled = false,
}) {
  const handleChange = useCallback(
    (event) => {
      const next =
        type === 'number' ? Number(event.target.value) : event.target.value;
      onChange(rowId, columnId, next);
    },
    [rowId, columnId, type, onChange],
  );

  if (columnId === 'status') {
    return (
      <TextField
        select
        size="small"
        fullWidth
        value={value ?? ''}
        onChange={handleChange}
        disabled={disabled}
        variant="standard"
        inputProps={{ 'aria-label': `Edit status for row ${rowId}` }}
        sx={{ minWidth: 120 }}
      >
        {STATUS_OPTIONS.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </TextField>
    );
  }

  return (
    <TextField
      size="small"
      fullWidth
      type={type === 'number' ? 'number' : 'text'}
      value={value ?? ''}
      onChange={handleChange}
      disabled={disabled}
      variant="standard"
      inputProps={{
        'aria-label': `Edit ${columnId} for row ${rowId}`,
        min: type === 'number' ? 0 : undefined,
      }}
    />
  );
}

export const EditableCell = memo(EditableCellComponent);
