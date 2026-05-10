import {
  Badge,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from '@mui/material'
import { NotificationsOutlined } from '@mui/icons-material'
import { useState } from 'react'
import { styles } from './header.styles'

export interface Notification {
  id: string
  message: string
  read: boolean
}

interface Props {
  notifications: Notification[]
}

export default function NotificationMenu({ notifications }: Props) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const unread = notifications.filter((n) => !n.read)

  return (
    <>
      <Tooltip title="Thông báo">
        <IconButton
          size="small"
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={styles.notifIcon}
        >
          <Badge badgeContent={unread.length} color="error" max={99}>
            <NotificationsOutlined />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        slotProps={{ paper: { sx: styles.notifPaper } }}
      >
        <Box sx={styles.notifHeader}>
          <Typography variant="subtitle1" fontWeight={600}>
            Thông báo
          </Typography>
          {unread.length > 0 && (
            <Chip label={`${unread.length} mới`} size="small" color="primary" />
          )}
        </Box>

        {notifications.length === 0 ? (
          <Box sx={styles.notifEmpty}>
            <Typography variant="body2" color="text.secondary">
              Không có thông báo nào
            </Typography>
          </Box>
        ) : (
          notifications.map((n) => (
            <MenuItem
              key={n.id}
              onClick={() => setAnchor(null)}
              sx={n.read ? styles.notifItemRead : styles.notifItemUnread}
            >
              <Box sx={styles.notifDot(n.read)} />
              <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                {n.message}
              </Typography>
            </MenuItem>
          ))
        )}
      </Menu>
    </>
  )
}
