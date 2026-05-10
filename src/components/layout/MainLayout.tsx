import type { ReactNode } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import Header from '@/components/header'
import Sidebar from '@/components/sidebar'
import { useUiStore } from '@/stores/uiStore'
import { layoutStyles as s } from './layout.styles'

interface Props {
  children: ReactNode
}

export default function MainLayout({ children }: Props) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('lg'))
  const isSidebarOpen = useUiStore((st) => st.isSidebarOpen)

  return (
    <Box sx={s.root}>
      {/* Fixed top bar */}
      <Header />

      {/* Left sidebar — permanent (desktop) / temporary overlay (mobile) */}
      <Sidebar />

      {/* Main area — shifts right based on sidebar width */}
      <Box component="main" sx={s.main(isSidebarOpen, isMobile)}>
        <Box sx={s.content}>
          {children}
        </Box>
      </Box>
    </Box>
  )
}
