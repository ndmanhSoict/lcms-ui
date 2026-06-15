import { createFileRoute, redirect } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { ProfilePage } from '@/features/profile'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/profile')({
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: ProfileRoutePage,
})

function ProfileRoutePage() {
  return (
    <MainLayout>
      <ProfilePage />
    </MainLayout>
  )
}
