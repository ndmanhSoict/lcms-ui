import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherClassesPage } from '@/features/teacher-teaching'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/my-classes')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherClassesRoute,
})

function TeacherClassesRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/teacher/my-classes' ? <TeacherClassesPage /> : <Outlet />
}
