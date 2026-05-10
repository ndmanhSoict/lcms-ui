import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import MainLayout from '@/components/layout'
import { useAuthStore } from '@/stores/authStore'

export const Route = createFileRoute('/_app')({
  // Guard: chưa đăng nhập thì về /login
  beforeLoad: () => {
    const { isAuthenticated } = useAuthStore.getState()
    if (!isAuthenticated) throw redirect({ to: '/login' })
  },
  component: AppLayout,
})

function AppLayout() {
  return (
    <MainLayout>
      <Outlet />
    </MainLayout>
  )
}
