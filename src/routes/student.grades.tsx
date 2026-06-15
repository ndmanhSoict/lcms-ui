import { createFileRoute, redirect } from '@tanstack/react-router'
import { StudentGradesPage } from '@/features/gradebook'
import { ROLE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/grades')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentGradesPage,
})
