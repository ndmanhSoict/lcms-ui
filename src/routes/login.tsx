import { createFileRoute, redirect } from '@tanstack/react-router'
import { LoginPage } from '@/features/auth'
import { useAuthStore } from '@/stores/authStore'
import { getRoleHomeRoute } from '@/utils/auth'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const { isAuthenticated, user } = useAuthStore.getState()
    if (isAuthenticated && user) {
      const homeRoute = getRoleHomeRoute(user.role)
      if (homeRoute) throw redirect({ to: homeRoute })
    }
  },
  component: LoginPage,
})
