import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchClassesPage } from '@/features/branch-classes'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/classes')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER && user?.role !== ROLE.STAFF) {
      throw redirect({ to: '/' })
    }
  },
  component: BranchClassesRoute,
})

function BranchClassesRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/branch/classes' ? <BranchClassesPage /> : <Outlet />
}
