import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ROLE } from '@/constants/role'
import { BranchDashboardPage } from '@/features/branch-dashboard'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER && user?.role !== ROLE.STAFF) {
      throw redirect({ to: '/' })
    }
  },
  component: BranchHomePage,
})

function BranchHomePage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <MainLayout>
      {pathname === '/branch' ? <BranchDashboardPage /> : <Outlet />}
    </MainLayout>
  )
}
