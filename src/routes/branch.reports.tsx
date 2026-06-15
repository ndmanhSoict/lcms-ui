import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchReportsPage } from '@/features/branch-reports'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/reports')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER) throw redirect({ to: '/' })
  },
  component: BranchReportsPage,
})
