import { Alert, Snackbar } from '@mui/material'
import { useUiStore } from '@/stores/uiStore'

export function GlobalSnackbar() {
  const snackbar = useUiStore((state) => state.snackbar)
  const hideSnackbar = useUiStore((state) => state.hideSnackbar)

  return (
    <Snackbar
      open={snackbar.open}
      autoHideDuration={5000}
      onClose={hideSnackbar}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <Alert
        severity={snackbar.severity}
        variant="filled"
        onClose={hideSnackbar}
        sx={{ maxWidth: 480, whiteSpace: 'pre-line' }}
      >
        {snackbar.message}
      </Alert>
    </Snackbar>
  )
}

