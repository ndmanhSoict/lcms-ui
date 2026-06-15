import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { ParentSchedulePage } from '@/features/parent-schedule'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/schedule')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentSchedulePage,
})
