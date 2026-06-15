import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherAssignmentsPage } from '@/features/assignments'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/assignments')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherAssignmentsPage,
})
