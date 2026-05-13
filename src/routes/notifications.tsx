import { createFileRoute, redirect } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { NotificationsPage } from '@/features/notifications'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/notifications')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: NotificationsRoute,
})

function NotificationsRoute() {
  return (
    <MainLayout>
      <NotificationsPage />
    </MainLayout>
  )
}
