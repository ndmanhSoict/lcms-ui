import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { ParentChildrenPage } from '@/features/parent-children'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/children')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentChildrenRoute,
})

function ParentChildrenRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/parent/children' ? <ParentChildrenPage /> : <Outlet />
}
