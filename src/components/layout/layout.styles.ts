import type { SxProps, Theme } from '@mui/material'
import { layout } from '@/theme/spacing'

const SIDEBAR_TRANSITION = 'margin-left 0.22s cubic-bezier(0.4,0,0.6,1), width 0.22s cubic-bezier(0.4,0,0.6,1)'

export const layoutStyles = {
  root: {
    display: 'flex',
    minHeight: '100vh',
    bgcolor: 'background.default',
  } satisfies SxProps<Theme>,

  main: (sidebarOpen: boolean, isMobile: boolean) =>
    ({
      flexGrow: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      paddingTop: `${layout.headerHeight}px`,
      // Trên mobile sidebar là overlay, không ảnh hưởng layout
      // marginLeft: isMobile ? 0 : sidebarOpen ? `${layout.sidebarWidth}px` : `${layout.sidebarCollapsed}px`,
      transition: isMobile ? 'none' : SIDEBAR_TRANSITION,
    }) satisfies SxProps<Theme>,

  content: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    p: { xs: 2, md: 3 },
  } satisfies SxProps<Theme>,
} as const
