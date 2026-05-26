import { useEffect } from 'react';
import { CssBaseline, ThemeProvider, createTheme, Box, Container } from '@mui/material';
import { TableProvider, useTableContext } from './context/TableContext';
import { EditableTable } from './components/table/EditableTable';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0' },
    secondary: { main: '#455a64' },
    background: { default: '#f4f6f8', paper: '#ffffff' },
    warning: { main: '#ed6c02', light: '#fff8e1' },
  },
  typography: {
    fontFamily: '"IBM Plex Sans", "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { size: 'small' } },
  },
});

/**
 * Warns users before navigating away with unsaved row drafts.
 */
function UnsavedChangesGuard() {
  const { unsavedCount } = useTableContext();

  useEffect(() => {
    const handler = (event) => {
      if (unsavedCount > 0) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [unsavedCount]);

  return null;
}

function AppContent() {
  return (
    <Box sx={{ minHeight: '100vh', py: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl">
        <EditableTable />
      </Container>
      <UnsavedChangesGuard />
    </Box>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TableProvider>
        <AppContent />
      </TableProvider>
    </ThemeProvider>
  );
}
