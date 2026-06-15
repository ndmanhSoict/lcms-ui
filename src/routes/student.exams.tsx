import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { StudentExamsPage } from '@/features/exams'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/student/exams')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.STUDENT) throw redirect({ to: '/' })
  },
  component: StudentExamsPage,
})
