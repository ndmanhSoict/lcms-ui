import { createFileRoute, redirect } from '@tanstack/react-router'
import { Box, Typography } from '@mui/material'
import { useAuthStore } from '@/stores/authStore'
import { getRoleHomeRoute } from '@/utils/auth'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (isAuthenticated && user) {
      const homeRoute = getRoleHomeRoute(user.role)
      if (homeRoute) throw redirect({ to: homeRoute })
    }
  },
  component: IndexPage,
})

function IndexPage() {
  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4">LCMS</Typography>
    </Box>
  )
}
