import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchSettingsPage } from '@/features/branch-settings'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/settings')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER) throw redirect({ to: '/' })
  },
  component: BranchSettingsPage,
})
