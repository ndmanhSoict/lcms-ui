import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { useState } from 'react'
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '@/features/notifications'
import type { NotificationItem } from '@/features/notifications'
import { useAuthStore } from '@/stores/authStore'
import { styles } from './header.styles'

function formatDateTime(value?: string) {
  if (!value) return 'Vừa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Vừa cập nhật'

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

function getNotificationVisual(type: string) {
  const normalized = type.toLowerCase()

  if (normalized.includes('class') || normalized.includes('session')) {
    return { icon: EventAvailableOutlined, color: '#10B981', label: 'Lớp học' }
  }

  if (normalized.includes('tuition') || normalized.includes('invoice') || normalized.includes('finance')) {
    return { icon: ReceiptLongOutlined, color: '#F59E0B', label: 'Học phí' }
  }

  if (normalized.includes('assignment') || normalized.includes('grade') || normalized.includes('exam')) {
    return { icon: AutoStoriesOutlined, color: '#7C3AED', label: 'Học tập' }
  }

  if (normalized.includes('attendance')) {
    return { icon: SchoolOutlined, color: '#EF4444', label: 'Điểm danh' }
  }

  return { icon: CampaignOutlined, color: '#2563EB', label: 'Hệ thống' }
}

function NotificationRow({
  item,
  onRead,
}: {
  item: NotificationItem
  onRead: (id: string) => void
}) {
  const visual = getNotificationVisual(item.type)
  const Icon = visual.icon

  return (
    <MenuItem
      onClick={() => {
        if (!item.isRead) onRead(item.id)
      }}
      sx={styles.notifItem(item.isRead, visual.color)}
    >
      <Box sx={styles.notifTypeIcon(visual.color)}>
        <Icon />
      </Box>

      <Box sx={styles.notifItemBody}>
        <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
          <Typography variant="body2" fontWeight={900} noWrap>
            {item.title}
          </Typography>
          <Chip label={visual.label} size="small" sx={styles.notifTypeChip(visual.color)} />
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={styles.notifPreview}>
          {item.body || 'Không có nội dung chi tiết.'}
        </Typography>
        <Typography variant="caption" color="text.secondary" fontWeight={700}>
          {formatDateTime(item.createdAt)}
        </Typography>
      </Box>

      <Box sx={styles.notifDot(item.isRead, visual.color)} />
    </MenuItem>
  )
}

export default function NotificationMenu() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const notificationsQuery = useQuery({
    queryKey: ['notifications', user?.id, 'header'],
    queryFn: () => getNotifications({ page: 1, limit: 8 }),
    enabled: Boolean(user?.id),
    refetchInterval: 60_000,
  })

  const unreadQuery = useQuery({
    queryKey: ['notifications', user?.id, 'header', 'unread-count'],
    queryFn: () => getNotifications({ page: 1, limit: 1, isRead: false }),
    enabled: Boolean(user?.id),
    refetchInterval: 60_000,
  })

  const notifications = notificationsQuery.data?.data ?? []
  const unreadCount =
    unreadQuery.data?.meta.total ?? notifications.filter((item) => !item.isRead).length

  const markReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const markAllMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
    },
  })

  const goToNotifications = () => {
    setAnchor(null)
    navigate({ to: '/notifications' })
  }

  return (
    <>
      <Tooltip title="Thông báo">
        <IconButton
          size="small"
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={styles.notifIcon}
        >
          <Badge badgeContent={unreadCount} color="error" max={99}>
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
          <Box>
            <Typography variant="subtitle1" fontWeight={900}>
              Thông báo
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight={650}>
              {unreadCount ? `${unreadCount} thông báo chưa đọc` : 'Bạn đã đọc hết thông báo'}
            </Typography>
          </Box>
          {unreadCount > 0 && (
            <Button
              size="small"
              startIcon={<DoneAllOutlined />}
              disabled={markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
            >
              Đọc hết
            </Button>
          )}
        </Box>

        {notificationsQuery.isLoading ? (
          <Box sx={styles.notifEmpty}>
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary" mt={1.5}>
              Đang tải thông báo...
            </Typography>
          </Box>
        ) : notifications.length === 0 ? (
          <Box sx={styles.notifEmpty}>
            <NotificationsOutlined color="disabled" />
            <Typography variant="body2" color="text.secondary" mt={1}>
              Không có thông báo nào
            </Typography>
          </Box>
        ) : (
          <Box sx={styles.notifList}>
            {notifications.map((item) => (
              <NotificationRow
                key={item.id}
                item={item}
                onRead={(id) => markReadMutation.mutate(id)}
              />
            ))}
          </Box>
        )}

        <Divider />
        <Box sx={styles.notifFooter}>
          <Button fullWidth variant="contained" onClick={goToNotifications}>
            Xem tất cả thông báo
          </Button>
        </Box>
      </Menu>
    </>
  )
}
