import { Outlet, createFileRoute, redirect, useRouterState } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { ParentClassesPage } from '@/features/parent-classes'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/classes')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentClassesRoute,
})

function ParentClassesRoute() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  return pathname === '/parent/classes' ? <ParentClassesPage /> : <Outlet />
}

