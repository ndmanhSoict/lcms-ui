import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchPeoplePage } from '@/features/branch-people'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/staff')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER) throw redirect({ to: '/branch' })
  },
  component: () => <BranchPeoplePage kind="staffs" />,
})
