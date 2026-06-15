import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { ParentAttendancePage } from '@/features/parent-attendance'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/attendance')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentAttendancePage,
})

