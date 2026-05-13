import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { TeacherClassDetailPage } from '@/features/teacher-teaching'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/teacher/my-classes/$classId')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.TEACHER) throw redirect({ to: '/' })
  },
  component: TeacherClassDetailPage,
})
