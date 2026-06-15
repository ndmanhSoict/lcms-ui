import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { StudentAssignmentsPage } from '@/features/assignments'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/assignments')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentAssignmentsPage,
})
