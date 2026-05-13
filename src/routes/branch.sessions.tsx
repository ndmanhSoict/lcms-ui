import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchSessionsPage } from '@/features/branch-sessions'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/sessions')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER && user?.role !== ROLE.STAFF) {
      throw redirect({ to: '/' })
    }
  },
  component: BranchSessionsRoute,
})

function BranchSessionsRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/branch/sessions' ? <BranchSessionsPage /> : <Outlet />
}
