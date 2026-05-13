import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherSessionsPage } from '@/features/teacher-teaching'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/sessions')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherSessionsRoute,
})

function TeacherSessionsRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/teacher/sessions' ? <TeacherSessionsPage /> : <Outlet />
}
