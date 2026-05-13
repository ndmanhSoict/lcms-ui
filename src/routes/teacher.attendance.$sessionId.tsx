import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherAttendanceDetailPage } from '@/features/teacher-attendance'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/attendance/$sessionId')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherAttendanceDetailPage,
})
