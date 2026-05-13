import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { StudentSchedulePage } from '@/features/student-schedule'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/schedule')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentSchedulePage,
})
