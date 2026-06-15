import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/constants/role'
import { ParentClassDetailPage } from '@/features/parent-classes'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/parent/classes/$classId')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
    if (user?.role !== ROLE.PARENT) throw redirect({ to: '/' })
  },
  component: ParentClassDetailPage,
})

