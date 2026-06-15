import { createFileRoute, redirect } from '@tanstack/react-router'
import { ChangePasswordPage } from '@/features/change-password'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/change-password')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: ChangePasswordPage,
})
