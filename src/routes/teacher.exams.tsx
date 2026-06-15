import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherExamsPage } from '@/features/exams'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/exams')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherExamsPage,
})
