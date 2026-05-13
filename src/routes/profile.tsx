import { createFileRoute, redirect } from '@tanstack/react-router'
import { Typography } from '@mui/material'
import MainLayout from '@/components/layout'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/profile')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: ProfilePage,
})

function ProfilePage() {
  return (
    <MainLayout>
      <Typography variant="h5" fontWeight={800}>
        Hồ sơ cá nhân
      </Typography>
    </MainLayout>
  )
}
