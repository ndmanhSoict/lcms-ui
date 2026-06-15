import { createFileRoute, redirect } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { MessagesPage } from '@/features/messages'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/messages')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: () => (
    <MainLayout>
      <MessagesPage />
    </MainLayout>
  ),
})
