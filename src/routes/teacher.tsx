import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { TeacherDashboardPage } from '@/features/teacher-dashboard'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherHomePage,
})

function TeacherHomePage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <MainLayout>
      {pathname === '/teacher' ? <TeacherDashboardPage /> : <Outlet />}
    </MainLayout>
  )
}
