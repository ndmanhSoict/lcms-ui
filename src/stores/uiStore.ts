import { create } from 'zustand'

type SnackbarSeverity = 'success' | 'error' | 'warning' | 'info'

interface Snackbar {
  open: boolean
  message: string
  severity: SnackbarSeverity
}

interface UiState {
  snackbar: Snackbar
  isSidebarOpen: boolean

  showSnackbar: (message: string, severity?: SnackbarSeverity) => void
  hideSnackbar: () => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useUiStore = create<UiState>()((set) => ({
  snackbar: { open: false, message: '', severity: 'info' },
  isSidebarOpen: true,

  showSnackbar: (message, severity = 'info') =>
    set({ snackbar: { open: true, message, severity } }),

  hideSnackbar: () =>
    set((s) => ({ snackbar: { ...s.snackbar, open: false } })),

  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),

  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
}))
