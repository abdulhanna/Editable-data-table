import { memo, useCallback } from 'react';
import {
  Box,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination as MuiPagination,
  Select,
  Typography,
} from '@mui/material';
import { useTableContext } from '../../context/TableContext';

const PAGE_SIZES = [25, 50, 100, 200];

function PaginationComponent() {
  const {
    pagination,
    setPageIndex,
    setPageSize,
    totalFiltered,
    isPagePending,
  } = useTableContext();

  const pageCount = Math.max(1, Math.ceil(totalFiltered / pagination.pageSize));

  const handlePageChange = useCallback(
    (_, page) => {
      setPageIndex(page - 1);
    },
    [setPageIndex],
  );

  const handlePageSizeChange = useCallback(
    (event) => {
      setPageSize(Number(event.target.value));
    },
    [setPageSize],
  );

  const from = totalFiltered === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1;
  const to = Math.min((pagination.pageIndex + 1) * pagination.pageSize, totalFiltered);

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        py: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {isPagePending && <CircularProgress size={16} aria-label="Loading page" />}
        <Typography variant="body2" color="text.secondary">
          Showing {from}–{to} of {totalFiltered.toLocaleString()} rows
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <FormControl size="small" sx={{ minWidth: 100 }}>
          <InputLabel id="page-size-label">Rows</InputLabel>
          <Select
            labelId="page-size-label"
            label="Rows"
            value={pagination.pageSize}
            onChange={handlePageSizeChange}
            disabled={isPagePending}
          >
            {PAGE_SIZES.map((size) => (
              <MenuItem key={size} value={size}>
                {size}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <MuiPagination
          count={pageCount}
          page={pagination.pageIndex + 1}
          onChange={handlePageChange}
          color="primary"
          shape="rounded"
          showFirstButton
          showLastButton
          siblingCount={1}
          boundaryCount={1}
          disabled={isPagePending}
          aria-label="Table pagination"
        />
      </Box>
    </Box>
  );
}

export const Pagination = memo(PaginationComponent);
