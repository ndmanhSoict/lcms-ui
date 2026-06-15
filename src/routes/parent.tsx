import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { ParentDashboardPage } from '@/features/parent-dashboard'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentHomePage,
})

function ParentHomePage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <MainLayout>
      {pathname === '/parent' ? <ParentDashboardPage /> : <Outlet />}
    </MainLayout>
  )
}
