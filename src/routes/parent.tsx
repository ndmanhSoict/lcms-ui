import { createFileRoute, redirect } from '@tanstack/react-router'
import { Typography } from '@mui/material'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentHomePage,
})

function ParentHomePage() {
  return (
    <MainLayout>
      <Typography variant="h5" fontWeight={800}>
        Tổng quan phụ huynh
      </Typography>
    </MainLayout>
  )
}
