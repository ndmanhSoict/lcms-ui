import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CampaignOutlined from '@mui/icons-material/CampaignOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import DraftsOutlined from '@mui/icons-material/DraftsOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import MailOutlineOutlined from '@mui/icons-material/MailOutlineOutlined'
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TipsAndUpdatesOutlined from '@mui/icons-material/TipsAndUpdatesOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { getTeacherOverview } from './teacher-dashboard.api'
import { teacherDashboardStyles as s } from './teacher-dashboard.styles'
import type { TeacherOverviewData, TeacherSessionItem } from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')

const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Sắp học',
  ongoing: 'Đang học',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  pending: 'Chờ điểm danh',
  submitted: 'Đã điểm danh',
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function getValidDate(value?: string) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function formatDateTime(value?: string) {
  const date = getValidDate(value)
  if (!date) return 'Đang cập nhật'

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function formatSessionDay(value?: string) {
  const date = getValidDate(value)
  if (!date) return 'Chưa xếp ngày'

  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

function getStatusLabel(status: string) {
  return STATUS_LABEL[status] ?? status
}

function getAttendanceColor(status: string) {
  return status === 'submitted' ? '#10B981' : '#F59E0B'
}

function getScheduleColor(status: string) {
  if (status === 'completed') return '#10B981'
  if (status === 'cancelled') return '#EF4444'
  if (status === 'ongoing') return '#4F8EF7'
  return '#7C3AED'
}

function getTeachingFocus(overview?: TeacherOverviewData) {
  if (!overview) return 'Sẵn sàng cho một ngày dạy học gọn gàng.'
  if (overview.schedule.pendingAttendanceCount > 0) {
    return 'Bạn còn điểm danh cần xử lý để hoàn tất dữ liệu buổi học.'
  }
  if (overview.assignments.pendingSubmissions > 0) {
    return 'Có bài nộp đang chờ chấm, ưu tiên phản hồi sớm cho học sinh.'
  }
  if (overview.schedule.todaySessions.length > 0) {
    return 'Lịch hôm nay đã sẵn sàng, hãy chuẩn bị nội dung cho từng lớp.'
  }
  return 'Hôm nay khá thoáng, đây là thời điểm tốt để chuẩn bị bài và rà soát lớp.'
}

function SessionList({
  emptyText,
  sessions,
  variant,
}: {
  emptyText: string
  sessions: TeacherSessionItem[]
  variant: 'today' | 'upcoming'
}) {
  if (!sessions.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1}>
          <CheckCircleOutlineOutlined color="success" />
          <Typography variant="body2" color="text.secondary">
            {emptyText}
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack sx={s.sessionList}>
      {sessions.map((session) => {
        const color = variant === 'today'
          ? getAttendanceColor(session.attendanceStatus)
          : getScheduleColor(session.status)
        const status = variant === 'today' ? session.attendanceStatus : session.status

        return (
          <Box key={`${session.id}-${session.classId}-${session.startTime}`} sx={s.sessionItem(color)}>
            <Box sx={s.timeBox(color)}>
              <Typography variant="caption" fontWeight={900}>
                {session.startTime || '--:--'}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={800}>
                {session.endTime || '--:--'}
              </Typography>
            </Box>

            <Box minWidth={0}>
              <Typography variant="body2" color="text.secondary" fontWeight={800}>
                {formatSessionDay(session.sessionDate)}
              </Typography>
              <Typography variant="subtitle2" fontWeight={900} sx={{ overflowWrap: 'anywhere' }}>
                {session.className}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {session.topic}
              </Typography>
            </Box>

            <Chip size="small" label={getStatusLabel(status)} sx={s.statusChip(color)} />
          </Box>
        )
      })}
    </Stack>
  )
}

export function TeacherDashboardPage() {
  const user = useAuthStore((state) => state.user)

  const overviewQuery = useQuery({
    queryKey: ['teachers', 'my-overview'],
    queryFn: getTeacherOverview,
  })

  const overview = overviewQuery.data
  const teacherName = overview?.profile?.fullName ?? user?.fullName ?? 'giáo viên'
  const subjects = overview?.profile?.teacherInfo?.subjects ?? []
  const activeClassPercent = overview?.classSummary.total
    ? (overview.classSummary.active / overview.classSummary.total) * 100
    : 0
  const assignmentWorkload = overview
    ? overview.assignments.pendingSubmissions + overview.assignments.dueSoon
    : 0

  const metrics = useMemo(
    () => [
      {
        label: 'Lớp đang phụ trách',
        value: formatNumber(overview?.classSummary.active ?? 0),
        helper: `${formatNumber(overview?.classSummary.totalStudents ?? 0)} học sinh đang theo học`,
        icon: ClassOutlined,
        color: '#10B981',
      },
      {
        label: 'Buổi học hôm nay',
        value: formatNumber(overview?.schedule.todaySessions.length ?? 0),
        helper: `${formatNumber(overview?.schedule.upcomingSessions.length ?? 0)} buổi sắp tới`,
        icon: EventAvailableOutlined,
        color: '#4F8EF7',
      },
      {
        label: 'Cần điểm danh',
        value: formatNumber(overview?.schedule.pendingAttendanceCount ?? 0),
        helper: 'Hoàn tất sau mỗi buổi học',
        icon: FactCheckOutlined,
        color: '#F59E0B',
      },
      {
        label: 'Bài nộp chờ chấm',
        value: formatNumber(overview?.assignments.pendingSubmissions ?? 0),
        helper: `${formatNumber(overview?.assignments.dueSoon ?? 0)} bài tập gần hạn`,
        icon: AssignmentTurnedInOutlined,
        color: '#EF4444',
      },
    ],
    [overview],
  )

  const actionItems = [
    {
      label: 'Điểm danh cần xử lý',
      value: overview?.schedule.pendingAttendanceCount ?? 0,
      helper: 'Rà soát các buổi học chưa gửi điểm danh.',
      icon: PendingActionsOutlined,
      color: '#F59E0B',
    },
    {
      label: 'Bài nộp chờ chấm',
      value: overview?.assignments.pendingSubmissions ?? 0,
      helper: 'Phản hồi nhanh giúp học sinh giữ nhịp học.',
      icon: AssignmentTurnedInOutlined,
      color: '#EF4444',
    },
    {
      label: 'Thông báo chưa đọc',
      value: overview?.communication.unreadNotifications ?? 0,
      helper: 'Theo dõi thông tin mới từ lớp và trung tâm.',
      icon: NotificationsActiveOutlined,
      color: '#7C3AED',
    },
    {
      label: 'Tin nhắn mới',
      value: overview?.communication.unreadMessages ?? 0,
      helper: 'Trao đổi với phụ huynh, học sinh và vận hành.',
      icon: MailOutlineOutlined,
      color: '#4F8EF7',
    },
  ]

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <CalendarMonthOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={800}>
              Cập nhật: {formatDateTime(overview?.asOf)}
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Tổng quan giảng dạy của {teacherName}
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            {getTeachingFocus(overview)}
          </Typography>

          <Box sx={s.heroPills}>
            <Chip
              icon={<AutoStoriesOutlined />}
              label={subjects.length ? subjects.join(', ') : 'Chưa cập nhật môn dạy'}
              sx={s.heroPill}
            />
            <Chip
              icon={<GroupsOutlined />}
              label={`${formatNumber(overview?.classSummary.totalStudents ?? 0)} học sinh`}
              sx={s.heroPill}
            />
            <Chip
              icon={<TrendingUpOutlined />}
              label={`${formatNumber(overview?.assignments.active ?? 0)} bài tập active`}
              sx={s.heroPill}
            />
          </Box>
        </Box>

        <Stack sx={s.heroPanel} spacing={2.25}>
          <Box sx={s.heroBadge}>
            <SchoolOutlined />
          </Box>
          <Box>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}>
              Nhịp dạy hôm nay
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {formatNumber(overview?.schedule.todaySessions.length ?? 0)} buổi học
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.82)', lineHeight: 1.65 }}>
            {assignmentWorkload > 0
              ? `${formatNumber(assignmentWorkload)} việc học tập cần bạn ưu tiên.`
              : 'Không có việc gấp, lớp học đang ở trạng thái nhẹ nhàng.'}
          </Typography>
        </Stack>
      </Paper>

      {overviewQuery.isError && (
        <Alert severity="error">
          Chưa tải được tổng quan giáo viên. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
        </Alert>
      )}

      {overviewQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : (
        <>
          <Box sx={s.metricGrid}>
            {metrics.map((metric) => {
              const Icon = metric.icon

              return (
                <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Box sx={s.metricIcon(metric.color)}>
                      <Icon />
                    </Box>
                    <Typography variant="body2" sx={s.metricLabel}>
                      {metric.label}
                    </Typography>
                  </Stack>
                  <Typography variant="h5" fontWeight={950} sx={s.metricValue}>
                    {metric.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {metric.helper}
                  </Typography>
                </Paper>
              )
            })}
          </Box>

          <Box sx={s.mainGrid}>
            <Stack spacing={2}>
              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <EventAvailableOutlined color="primary" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Lịch dạy hôm nay
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={`${formatNumber(overview?.schedule.todaySessions.length ?? 0)} buổi`}
                    sx={s.statusChip('#4F8EF7')}
                  />
                </Box>

                <SessionList
                  sessions={overview?.schedule.todaySessions ?? []}
                  variant="today"
                  emptyText="Hôm nay chưa có lịch dạy nào."
                />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <CalendarMonthOutlined color="secondary" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Buổi học sắp tới
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={`${formatNumber(overview?.schedule.upcomingSessions.length ?? 0)} lịch`}
                    sx={s.statusChip('#7C3AED')}
                  />
                </Box>

                <SessionList
                  sessions={overview?.schedule.upcomingSessions ?? []}
                  variant="upcoming"
                  emptyText="Chưa có buổi học sắp tới trong dữ liệu hiện tại."
                />
              </Paper>
            </Stack>

            <Stack spacing={2}>
              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <TipsAndUpdatesOutlined color="warning" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Việc cần chú ý
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={1.5}>
                  {actionItems.map((item) => {
                    const Icon = item.icon

                    return (
                      <Box key={item.label} sx={s.actionItem(item.color)}>
                        <Stack direction="row" spacing={1.5} alignItems="flex-start">
                          <Box sx={s.metricIcon(item.color)}>
                            <Icon />
                          </Box>
                          <Box minWidth={0}>
                            <Typography variant="body2" color="text.secondary" fontWeight={800}>
                              {item.label}
                            </Typography>
                            <Typography variant="h5" fontWeight={950} lineHeight={1.15}>
                              {formatNumber(item.value)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {item.helper}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    )
                  })}
                </Stack>
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <CampaignOutlined color="success" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Nhịp lớp học
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={2.25}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" gap={1}>
                      <Typography variant="body2" color="text.secondary" fontWeight={800}>
                        Lớp active
                      </Typography>
                      <Typography variant="body2" fontWeight={900}>
                        {formatNumber(overview?.classSummary.active ?? 0)}/
                        {formatNumber(overview?.classSummary.total ?? 0)}
                      </Typography>
                    </Stack>
                    <Box sx={s.progressTrack} mt={1}>
                      <Box sx={s.progressFill(activeClassPercent, '#10B981')} />
                    </Box>
                  </Box>

                  <Box sx={s.activityGrid}>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={800}>
                        Lớp sắp mở
                      </Typography>
                      <Typography variant="h6" fontWeight={950}>
                        {formatNumber(overview?.classSummary.upcoming ?? 0)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={800}>
                        Lớp đã hoàn tất
                      </Typography>
                      <Typography variant="h6" fontWeight={950}>
                        {formatNumber(overview?.classSummary.completed ?? 0)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={800}>
                        Bản nháp bài tập
                      </Typography>
                      <Typography variant="h6" fontWeight={950}>
                        {formatNumber(overview?.assignments.draft ?? 0)}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={800}>
                        Bài tập gần hạn
                      </Typography>
                      <Typography variant="h6" fontWeight={950}>
                        {formatNumber(overview?.assignments.dueSoon ?? 0)}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <DraftsOutlined color="info" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Kênh liên lạc
                    </Typography>
                  </Box>
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Box sx={s.actionItem('#7C3AED')} flex={1}>
                    <NotificationsActiveOutlined color="secondary" />
                    <Typography variant="h6" fontWeight={950} mt={1}>
                      {formatNumber(overview?.communication.unreadNotifications ?? 0)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      thông báo mới
                    </Typography>
                  </Box>
                  <Box sx={s.actionItem('#4F8EF7')} flex={1}>
                    <MailOutlineOutlined color="primary" />
                    <Typography variant="h6" fontWeight={950} mt={1}>
                      {formatNumber(overview?.communication.unreadMessages ?? 0)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      tin nhắn mới
                    </Typography>
                  </Box>
                </Stack>
              </Paper>
            </Stack>
          </Box>
        </>
      )}
    </Stack>
  )
}
