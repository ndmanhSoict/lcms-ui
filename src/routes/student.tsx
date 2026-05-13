import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { StudentDashboardPage } from '@/features/student-dashboard'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentHomePage,
})

function StudentHomePage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <MainLayout>
      {pathname === '/student' ? <StudentDashboardPage /> : <Outlet />}
    </MainLayout>
  )
}
