import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherAttendancePage } from '@/features/teacher-attendance'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/attendance')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherAttendanceRoute,
})

function TeacherAttendanceRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/teacher/attendance' ? <TeacherAttendancePage /> : <Outlet />
}
