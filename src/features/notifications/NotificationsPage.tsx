import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import MarkEmailReadOutlined from '@mui/icons-material/MarkEmailReadOutlined'
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined'
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import RefreshOutlined from '@mui/icons-material/RefreshOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TodayOutlined from '@mui/icons-material/TodayOutlined'
import { useAuthStore } from '@/stores/authStore'
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './notifications.api'
import { notificationStyles as s } from './notifications.styles'
import type { NotificationItem, NotificationSummary } from './types'

type FilterStatus = 'all' | 'unread' | 'read'

const EMPTY_NOTIFICATIONS: NotificationItem[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatDateTime(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function getDateKey(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function buildSummary(notifications: NotificationItem[]): NotificationSummary {
  const todayKey = new Date().toISOString().slice(0, 10)

  return {
    total: notifications.length,
    unread: notifications.filter((item) => !item.isRead).length,
    read: notifications.filter((item) => item.isRead).length,
    today: notifications.filter((item) => getDateKey(item.createdAt) === todayKey).length,
  }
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

function NotificationCard({
  item,
  onMarkRead,
  isPending,
}: {
  item: NotificationItem
  onMarkRead: (id: string) => void
  isPending: boolean
}) {
  const visual = getNotificationVisual(item.type)
  const Icon = visual.icon

  return (
    <Box sx={s.notificationCard(item.isRead, visual.color)}>
      <Box sx={s.notificationIcon(visual.color)}>
        <Icon />
      </Box>

      <Box minWidth={0}>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems={{ xs: 'flex-start', sm: 'center' }}>
          <Typography variant="subtitle1" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
            {item.title}
          </Typography>
          <Chip
            size="small"
            label={visual.label}
            sx={{
              bgcolor: `${visual.color}1A`,
              color: visual.color,
              fontWeight: 850,
              flexShrink: 0,
            }}
          />
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.65, overflowWrap: 'anywhere' }}>
          {item.body || 'Không có nội dung chi tiết.'}
        </Typography>

        <Stack direction="row" spacing={1} alignItems="center" mt={1.25} flexWrap="wrap" useFlexGap>
          <AccessTimeOutlined fontSize="small" color="action" />
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            {formatDateTime(item.createdAt)}
          </Typography>
          <Chip
            size="small"
            color={item.isRead ? 'default' : 'primary'}
            variant={item.isRead ? 'outlined' : 'filled'}
            label={item.isRead ? 'Đã đọc' : 'Chưa đọc'}
          />
          {!item.isRead && (
            <Button
              size="small"
              startIcon={<MarkEmailReadOutlined />}
              disabled={isPending}
              onClick={() => onMarkRead(item.id)}
            >
              Đánh dấu đã đọc
            </Button>
          )}
        </Stack>
      </Box>

      {!item.isRead && <Box sx={s.unreadDot} />}
    </Box>
  )
}

export function NotificationsPage() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<FilterStatus>('all')

  const notificationsQuery = useQuery({
    queryKey: ['notifications', user?.id, filter],
    queryFn: () =>
      getNotifications({
        page: 1,
        limit: 50,
        isRead: filter === 'all' ? undefined : filter === 'read',
      }),
    enabled: Boolean(user?.id),
  })

  const allCountQuery = useQuery({
    queryKey: ['notifications', user?.id, 'count', 'all'],
    queryFn: () => getNotifications({ page: 1, limit: 1 }),
    enabled: Boolean(user?.id),
  })

  const unreadCountQuery = useQuery({
    queryKey: ['notifications', user?.id, 'count', 'unread'],
    queryFn: () => getNotifications({ page: 1, limit: 1, isRead: false }),
    enabled: Boolean(user?.id),
  })

  const readCountQuery = useQuery({
    queryKey: ['notifications', user?.id, 'count', 'read'],
    queryFn: () => getNotifications({ page: 1, limit: 1, isRead: true }),
    enabled: Boolean(user?.id),
  })

  const notifications = notificationsQuery.data?.data ?? EMPTY_NOTIFICATIONS
  const localSummary = useMemo(() => buildSummary(notifications), [notifications])
  const summary: NotificationSummary = {
    total: allCountQuery.data?.meta.total ?? localSummary.total,
    unread: unreadCountQuery.data?.meta.total ?? localSummary.unread,
    read: readCountQuery.data?.meta.total ?? localSummary.read,
    today: localSummary.today,
  }
  const updatedLabel = notificationsQuery.dataUpdatedAt
    ? formatDateTime(new Date(notificationsQuery.dataUpdatedAt).toISOString())
    : 'Đang cập nhật'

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

  const summaryCards = [
    {
      label: 'Tổng thông báo',
      value: summary.total,
      icon: NotificationsNoneOutlined,
      color: '#2563EB',
    },
    {
      label: 'Chưa đọc',
      value: summary.unread,
      icon: NotificationsActiveOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Đã xử lý',
      value: summary.read,
      icon: DoneAllOutlined,
      color: '#10B981',
    },
    {
      label: 'Trong hôm nay',
      value: summary.today,
      icon: TodayOutlined,
      color: '#7C3AED',
    },
  ]

  return (
    <Stack sx={s.page}>
      <Box sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <AccessTimeOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              Cập nhật {updatedLabel}
            </Typography>
          </Box>
          <Typography variant="h4" fontWeight={950} sx={s.heroTitle}>
            Trung tâm thông báo
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            Theo dõi các cập nhật quan trọng về lớp học, lịch học, học phí và hoạt động trong hệ thống.
          </Typography>
        </Box>

        <Box sx={s.heroPanel}>
          <Stack spacing={2}>
            <Box sx={s.heroIcon}>
              <NotificationsActiveOutlined />
            </Box>
            <Box>
              <Typography variant="h3" fontWeight={950}>
                {formatNumber(summary.unread)}
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
                thông báo chưa đọc đang chờ bạn xem.
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="inherit"
              startIcon={<DoneAllOutlined />}
              disabled={!summary.unread || markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
              sx={{ color: '#2563EB', fontWeight: 900 }}
            >
              Đánh dấu tất cả đã đọc
            </Button>
          </Stack>
        </Box>
      </Box>

      <Box sx={s.summaryGrid}>
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <Paper key={card.label} elevation={0} sx={s.summaryCard(card.color)}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={s.summaryIcon(card.color)}>
                  <Icon />
                </Box>
                <Box minWidth={0}>
                  <Typography variant="body2" color="text.secondary" fontWeight={750} noWrap>
                    {card.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={950} sx={{ mt: 0.25 }}>
                    {formatNumber(card.value)}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Box sx={s.panelTitle}>
          <Box sx={s.titleWithIcon}>
            <NotificationsNoneOutlined color="primary" />
            <Box>
              <Typography variant="h6" fontWeight={950}>
                Danh sách thông báo
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Hiển thị theo trạng thái đọc của tài khoản hiện tại.
              </Typography>
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              size="small"
              startIcon={<RefreshOutlined />}
              onClick={() => notificationsQuery.refetch()}
              disabled={notificationsQuery.isFetching}
            >
              Làm mới
            </Button>
            <Button
              size="small"
              variant="contained"
              startIcon={<DoneAllOutlined />}
              disabled={!summary.unread || markAllMutation.isPending}
              onClick={() => markAllMutation.mutate()}
            >
              Đọc tất cả
            </Button>
          </Stack>
        </Box>

        <Tabs value={filter} onChange={(_, value: FilterStatus) => setFilter(value)} sx={s.tabs}>
          <Tab value="all" label="Tất cả" />
          <Tab value="unread" label="Chưa đọc" />
          <Tab value="read" label="Đã đọc" />
        </Tabs>

        <Box mt={2}>
          {notificationsQuery.isLoading ? (
            <Stack alignItems="center" py={8}>
              <CircularProgress />
              <Typography variant="body2" color="text.secondary" mt={2}>
                Đang tải thông báo...
              </Typography>
            </Stack>
          ) : notificationsQuery.isError ? (
            <Alert severity="error">
              Không thể tải danh sách thông báo. Vui lòng thử lại sau.
            </Alert>
          ) : notifications.length === 0 ? (
            <Box sx={s.emptyState}>
              <Stack alignItems="center" spacing={1.25}>
                <CheckCircleOutlineOutlined color="success" />
                <Typography variant="subtitle2" fontWeight={900}>
                  Không có thông báo nào
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Khi có cập nhật mới, thông báo sẽ xuất hiện tại đây và trong popup ở header.
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Stack sx={s.notificationList}>
              {notifications.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  onMarkRead={(id) => markReadMutation.mutate(id)}
                  isPending={markReadMutation.isPending}
                />
              ))}
            </Stack>
          )}
        </Box>
      </Paper>
    </Stack>
  )
}
