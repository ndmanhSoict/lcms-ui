import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { StudentAttendancePage } from '@/features/student-attendance'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/attendance')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentAttendancePage,
})
