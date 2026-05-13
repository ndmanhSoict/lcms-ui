import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { AdminBranchesPage } from '@/features/admin-branches'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/admin/branches')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()

    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.SYSTEM_OWNER) throw redirect({ to: '/' })
  },
  component: AdminBranchesRoute,
})

function AdminBranchesRoute() {
  return <AdminBranchesPage />
}
