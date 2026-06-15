import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { BranchClassroomsPage } from '@/features/branch-classrooms'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/branch/classrooms')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.BRANCH_OWNER && user?.role !== ROLE.STAFF) {
      throw redirect({ to: '/' })
    }
  },
  component: BranchClassroomsPage,
})
