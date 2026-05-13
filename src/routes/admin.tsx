import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { AdminDashboardPage } from '@/features/admin-dashboard'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/admin')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()

    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.SYSTEM_OWNER) throw redirect({ to: '/' })
  },
  component: AdminRoute,
})

function AdminRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <MainLayout>
      {pathname === '/admin' ? <AdminDashboardPage /> : <Outlet />}
    </MainLayout>
  )
}
