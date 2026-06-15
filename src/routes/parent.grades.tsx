import { createFileRoute, redirect } from '@tanstack/react-router'
import { ParentGradesPage } from '@/features/gradebook'
import { ROLE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/grades')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentGradesPage,
})
