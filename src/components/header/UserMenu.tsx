import {
  Box,
  Chip,
  Divider,
  ListItemIcon,
  Menu,
  MenuItem,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import KeyboardArrowDownRounded from '@mui/icons-material/KeyboardArrowDownRounded'
import LockOutlined from '@mui/icons-material/LockOutlined'
import LogoutOutlined from '@mui/icons-material/LogoutOutlined'
import PersonOutlined from '@mui/icons-material/PersonOutlined'
import { useState } from 'react'
import { ROLE_COLOR, ROLE_LABEL } from '@/constants/role'
import type { AuthUser } from '@/types'
import UserAvatar from './UserAvatar'
import { styles } from './header.styles'

interface Props {
  user: AuthUser
  onProfile: () => void
  onChangePassword: () => void
  onLogout: () => void
}

export default function UserMenu({ user, onProfile, onChangePassword, onLogout }: Props) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const color = ROLE_COLOR[user.role]
  const close = () => setAnchor(null)

  return (
    <>
      {/* ── Trigger ── */}
      <Box
        role="button"
        tabIndex={0}
        aria-label={`Mở menu tài khoản ${user.fullName}`}
        sx={styles.userButton}
        onClick={(e) => setAnchor(e.currentTarget)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setAnchor(e.currentTarget)
          }
        }}
      >
        <UserAvatar name={user.fullName} color={color} />

        {!isMobile && (
          <>
            <Box sx={styles.userNameBox}>
              <Typography
                variant="body2"
                fontWeight={600}
                noWrap
                sx={{ ...styles.userName, color: 'text.secondary' }}
              >
                {user.fullName}
              </Typography>
              <Typography
                variant="caption"
                noWrap
                display="block"
                sx={{ color, fontWeight: 600, lineHeight: 1.2 }}
              >
                {ROLE_LABEL[user.role]}
              </Typography>
            </Box>
            <KeyboardArrowDownRounded sx={styles.userChevron} />
          </>
        )}
      </Box>

      {/* ── Dropdown ── */}
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={close}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{ paper: { sx: styles.userMenuPaper } }}
      >
        {/* User info */}
        <Box sx={styles.userMenuInfo}>
          <Typography variant="subtitle2" fontWeight={600} noWrap>
            {user.fullName}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            {user.email}
          </Typography>
          <Chip label={ROLE_LABEL[user.role]} size="small" sx={styles.userMenuChip(color)} />
        </Box>

        <Divider />

        <MenuItem
          onClick={() => {
            close()
            onProfile()
          }}
          sx={styles.userMenuItem}
        >
          <ListItemIcon sx={styles.listItemIcon}>
            <PersonOutlined fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Hồ sơ cá nhân</Typography>
        </MenuItem>

        <MenuItem
          onClick={() => {
            close()
            onChangePassword()
          }}
          sx={styles.userMenuItem}
        >
          <ListItemIcon sx={styles.listItemIcon}>
            <LockOutlined fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2">Đổi mật khẩu</Typography>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            close()
            onLogout()
          }}
          sx={styles.userMenuItemDanger}
        >
          <ListItemIcon sx={styles.listItemIconDanger}>
            <LogoutOutlined fontSize="small" />
          </ListItemIcon>
          <Typography variant="body2" fontWeight={500}>
            Đăng xuất
          </Typography>
        </MenuItem>
      </Menu>
    </>
  )
}
