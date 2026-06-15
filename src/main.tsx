import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { routeTree } from './routeTree.gen'
import { queryClient } from './lib/queryClient'
import { NotificationSocketBridge } from './features/notifications'
import { GlobalSnackbar } from './components/feedback'
import { theme } from './theme/theme'
import './lib/dayjs'

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <NotificationSocketBridge />
        <RouterProvider router={router} />
        <GlobalSnackbar />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
