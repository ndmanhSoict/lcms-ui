import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { StudentEvaluationsPage } from '@/features/student-evaluations'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/evaluations')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentEvaluationsPage,
})
