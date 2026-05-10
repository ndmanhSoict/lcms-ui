import { AppBar, Box, IconButton, Toolbar, Tooltip } from '@mui/material'
import { Menu as MenuIcon } from '@mui/icons-material'
import { useNavigate } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/authStore'
import { useUiStore } from '@/stores/uiStore'
import { ROLE_HOME_ROUTE } from '@/constants/role'
import HeaderLogo from './HeaderLogo'
import NotificationMenu from './NotificationMenu'
import UserMenu from './UserMenu'
import { styles } from './header.styles'
import type { Notification } from './NotificationMenu'

// Placeholder — thay bằng useNotifications hook khi có Socket.io
const MOCK_NOTIFICATIONS: Notification[] = []

export default function Header() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const toggleSidebar = useUiStore((s) => s.toggleSidebar)

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate({ to: '/login' })
  }

  return (
    <AppBar position="fixed" elevation={0} color="inherit" sx={styles.appBar}>
      <Toolbar sx={styles.toolbar}>

        <Tooltip title="Menu">
          <IconButton size="small" onClick={toggleSidebar} sx={{ color: 'text.secondary' }}>
            <MenuIcon />
          </IconButton>
        </Tooltip>

        <HeaderLogo onClick={() => navigate({ to: ROLE_HOME_ROUTE[user.role] })} />

        <Box sx={styles.spacer} />

        <NotificationMenu notifications={MOCK_NOTIFICATIONS} />

        <UserMenu
          user={user}
          onProfile={() => navigate({ to: '/profile' })}
          onChangePassword={() => navigate({ to: '/change-password' })}
          onLogout={handleLogout}
        />

      </Toolbar>
    </AppBar>
  )
}
