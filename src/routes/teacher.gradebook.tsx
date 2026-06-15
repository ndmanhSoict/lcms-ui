import { createFileRoute, redirect } from '@tanstack/react-router'
import { TeacherGradebookPage } from '@/features/gradebook'
import { ROLE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/gradebook')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherGradebookPage,
})
