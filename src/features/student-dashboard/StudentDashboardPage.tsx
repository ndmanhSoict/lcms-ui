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
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import EmojiEventsOutlined from '@mui/icons-material/EmojiEventsOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import LocalFireDepartmentOutlined from '@mui/icons-material/LocalFireDepartmentOutlined'
import MailOutlineOutlined from '@mui/icons-material/MailOutlineOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { getStudentOverview } from './student-dashboard.api'
import { studentDashboardStyles as s } from './student-dashboard.styles'
import type {
  StudentAssignmentItem,
  StudentOverviewData,
  StudentSessionItem,
} from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const STATUS_LABEL: Record<string, string> = {
  active: 'Đang học',
  scheduled: 'Sắp học',
  ongoing: 'Đang học',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  pending: 'Chưa nộp',
  submitted: 'Đã nộp',
  graded: 'Đã chấm',
  late: 'Nộp muộn',
  missing: 'Thiếu bài',
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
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

function formatDueDate(value?: string) {
  const date = getValidDate(value)
  if (!date) return 'Chưa có hạn nộp'

  return new Intl.DateTimeFormat('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  }).format(date)
}

function getStatusLabel(status: string) {
  return STATUS_LABEL[status] ?? status
}

function getScheduleColor(status: string) {
  if (status === 'completed') return '#10B981'
  if (status === 'cancelled') return '#EF4444'
  if (status === 'ongoing') return '#4F8EF7'
  return '#7C3AED'
}

function getAssignmentColor(status: string) {
  if (status === 'graded') return '#10B981'
  if (status === 'submitted') return '#4F8EF7'
  if (status === 'late' || status === 'missing') return '#EF4444'
  return '#F59E0B'
}

function getStudyFocus(overview?: StudentOverviewData) {
  if (!overview) return 'Sẵn sàng cho một ngày học tập gọn gàng.'
  if (overview.schedule.todaySessions.length > 0) {
    return 'Bạn có lịch học hôm nay. Hãy kiểm tra giờ học, lớp học và chuẩn bị bài trước khi vào lớp.'
  }
  if (overview.assignments.active.length > 0) {
    return 'Có bài tập đang mở. Ưu tiên hoàn thành những bài gần hạn để giữ nhịp học ổn định.'
  }
  if (overview.attendance.attendanceRate > 0 && overview.attendance.attendanceRate < 80) {
    return 'Tỉ lệ chuyên cần cần cải thiện. Theo dõi lịch học sắp tới để không bỏ lỡ buổi quan trọng.'
  }
  return 'Hôm nay khá thoáng, đây là thời điểm tốt để ôn lại bài cũ và xem điểm mới nhất.'
}

function SessionList({
  emptyText,
  sessions,
}: {
  emptyText: string
  sessions: StudentSessionItem[]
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
        const color = getScheduleColor(session.status)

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
              <Typography variant="body2" color="text.secondary" fontWeight={850}>
                {formatSessionDay(session.sessionDate)}
              </Typography>
              <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                {session.className}
              </Typography>
              <Typography variant="body2" color="text.secondary" noWrap>
                {session.topic}
              </Typography>
            </Box>

            <Chip size="small" label={getStatusLabel(session.status)} sx={s.statusChip(color)} />
          </Box>
        )
      })}
    </Stack>
  )
}

function AssignmentList({ assignments }: { assignments: StudentAssignmentItem[] }) {
  if (!assignments.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1}>
          <EmojiEventsOutlined color="success" />
          <Typography variant="body2" color="text.secondary">
            Bạn không có bài tập đang mở.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack spacing={1.5}>
      {assignments.slice(0, 5).map((assignment) => {
        const color = getAssignmentColor(assignment.status)

        return (
          <Box key={`${assignment.id}-${assignment.title}`} sx={s.assignmentItem(color)}>
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Box sx={s.metricIcon(color)}>
                <AssignmentOutlined />
              </Box>
              <Box minWidth={0} flex={1}>
                <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} justifyContent="space-between">
                  <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {assignment.title}
                  </Typography>
                  <Chip size="small" label={getStatusLabel(assignment.status)} sx={s.statusChip(color)} />
                </Stack>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {assignment.className}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Hạn nộp: {formatDueDate(assignment.dueDate)}
                </Typography>
              </Box>
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

export function StudentDashboardPage() {
  const user = useAuthStore((state) => state.user)

  const overviewQuery = useQuery({
    queryKey: ['students', 'my-overview'],
    queryFn: getStudentOverview,
  })

  const overview = overviewQuery.data
  const studentName = overview?.profile?.fullName ?? user?.fullName ?? 'học sinh'
  const totalActiveClasses = overview?.classes.totalActive || overview?.classes.items.length || 0
  const attendanceRate = overview?.attendance.attendanceRate ?? 0
  const assignmentCount = overview?.assignments.active.length ?? 0
  const notificationCount = overview?.communication.unreadNotifications ?? 0
  const messageCount = overview?.communication.unreadMessages ?? 0
  const submittedAssignments = overview?.assignments.submissionByStatus.submitted ?? 0
  const gradedAssignments = overview?.assignments.submissionByStatus.graded ?? 0

  const metrics = useMemo(
    () => [
      {
        label: 'Lớp đang học',
        value: formatNumber(totalActiveClasses),
        helper: `${formatNumber(overview?.classes.items.length ?? 0)} lớp có trong hồ sơ`,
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
        label: 'Tỉ lệ chuyên cần',
        value: formatPercent(attendanceRate),
        helper: `${formatNumber(overview?.attendance.last30DaysTotal ?? 0)} buổi trong 30 ngày`,
        icon: TrendingUpOutlined,
        color: '#7C3AED',
      },
      {
        label: 'Bài tập đang mở',
        value: formatNumber(assignmentCount),
        helper: `${formatNumber(submittedAssignments)} đã nộp · ${formatNumber(gradedAssignments)} đã chấm`,
        icon: AssignmentOutlined,
        color: '#F59E0B',
      },
    ],
    [assignmentCount, attendanceRate, gradedAssignments, overview, submittedAssignments, totalActiveClasses],
  )

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <CalendarMonthOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              Cập nhật: {formatDateTime(overview?.asOf)}
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Bảng học tập của {studentName}
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            {getStudyFocus(overview)}
          </Typography>

          <Box sx={s.heroPills}>
            <Chip
              icon={<MenuBookOutlined />}
              label={`${formatNumber(totalActiveClasses)} lớp đang học`}
              sx={s.heroPill}
            />
            <Chip
              icon={<AssignmentOutlined />}
              label={`${formatNumber(assignmentCount)} bài tập mở`}
              sx={s.heroPill}
            />
            <Chip
              icon={<NotificationsActiveOutlined />}
              label={`${formatNumber(notificationCount + messageCount)} cập nhật mới`}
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
              Nhịp học hôm nay
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {formatNumber(overview?.schedule.todaySessions.length ?? 0)} buổi học
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
            {assignmentCount > 0
              ? `${formatNumber(assignmentCount)} bài tập cần theo dõi để không trễ hạn.`
              : 'Không có bài tập gấp, bạn có thể dành thời gian ôn tập và xem điểm mới.'}
          </Typography>
        </Stack>
      </Paper>

      {overviewQuery.isError && (
        <Alert severity="error">
          Chưa tải được tổng quan học sinh. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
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
                      Lịch học hôm nay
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
                  emptyText="Hôm nay chưa có lịch học nào."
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
                  emptyText="Chưa có buổi học sắp tới trong dữ liệu hiện tại."
                />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <MenuBookOutlined color="success" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Lớp đang theo học
                    </Typography>
                  </Box>
                </Box>

                {overview?.classes.items.length ? (
                  <Box sx={s.classGrid}>
                    {overview.classes.items.slice(0, 4).map((classItem, index) => {
                      const color = ['#10B981', '#4F8EF7', '#F59E0B', '#7C3AED'][index % 4]

                      return (
                        <Box key={`${classItem.id}-${classItem.name}`} sx={s.classItem(color)}>
                          <Stack direction="row" spacing={1.25} alignItems="flex-start">
                            <Box sx={s.metricIcon(color)}>
                              <AutoStoriesOutlined />
                            </Box>
                            <Box minWidth={0}>
                              <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                                {classItem.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" noWrap>
                                {classItem.subjectName} · {classItem.teacherName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {classItem.schedule}
                              </Typography>
                            </Box>
                          </Stack>
                        </Box>
                      )
                    })}
                  </Box>
                ) : (
                  <Box sx={s.emptyState}>
                    <Typography variant="body2" color="text.secondary">
                      Chưa có lớp đang học trong hồ sơ.
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Stack>

            <Stack spacing={2}>
              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <PendingActionsOutlined color="warning" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Bài tập cần theo dõi
                    </Typography>
                  </Box>
                </Box>
                <AssignmentList assignments={overview?.assignments.active ?? []} />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <LocalFireDepartmentOutlined color="error" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Tiến độ học tập
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={2.25}>
                  <Box>
                    <Stack direction="row" justifyContent="space-between" gap={1}>
                      <Typography variant="body2" color="text.secondary" fontWeight={850}>
                        Chuyên cần
                      </Typography>
                      <Typography variant="body2" fontWeight={950}>
                        {formatPercent(attendanceRate)}
                      </Typography>
                    </Stack>
                    <Box sx={s.progressTrack} mt={1}>
                      <Box sx={s.progressFill(attendanceRate, '#10B981')} />
                    </Box>
                  </Box>

                  <Box sx={s.miniGrid}>
                    <Box sx={s.miniStat('#10B981')}>
                      <CheckCircleOutlineOutlined color="success" />
                      <Typography variant="h6" fontWeight={950} mt={1}>
                        {formatNumber(overview?.attendance.present ?? 0)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        buổi có mặt
                      </Typography>
                    </Box>
                    <Box sx={s.miniStat('#EF4444')}>
                      <CalendarMonthOutlined color="error" />
                      <Typography variant="h6" fontWeight={950} mt={1}>
                        {formatNumber(overview?.attendance.absent ?? 0)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        buổi vắng
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <GradeOutlined color="success" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Điểm mới nhất
                    </Typography>
                  </Box>
                </Box>

                {overview?.grades.latestPublished.length ? (
                  <Stack spacing={1.5}>
                    {overview.grades.latestPublished.slice(0, 3).map((grade) => (
                      <Box key={`${grade.id}-${grade.academicPeriod}`} sx={s.gradeItem}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box sx={s.scoreBadge('#10B981')}>
                            <Typography variant="subtitle1" fontWeight={950}>
                              {grade.score ?? (grade.letterGrade || '--')}
                            </Typography>
                          </Box>
                          <Box minWidth={0}>
                            <Typography variant="subtitle2" fontWeight={950} noWrap>
                              {grade.subjectName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" noWrap>
                              {grade.className} · {grade.academicPeriod}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Cập nhật: {formatDateTime(grade.publishedAt)}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Box sx={s.emptyState}>
                    <Typography variant="body2" color="text.secondary">
                      Chưa có điểm đã công bố.
                    </Typography>
                  </Box>
                )}
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <AccountBalanceWalletOutlined color="info" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Học phí và liên lạc
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={1.5}>
                  <Box sx={s.miniStat('#F59E0B')}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <PaymentsOutlined color="warning" />
                      <Box minWidth={0}>
                        <Typography variant="body2" color="text.secondary" fontWeight={850}>
                          Cần thanh toán
                        </Typography>
                        <Typography variant="h6" fontWeight={950}>
                          {formatCurrency(overview?.finance.unpaidAmount ?? 0)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatNumber(overview?.finance.unpaidInvoices ?? 0)} hóa đơn chưa thanh toán
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Box sx={s.miniGrid}>
                    <Box sx={s.miniStat('#7C3AED')}>
                      <NotificationsActiveOutlined color="secondary" />
                      <Typography variant="h6" fontWeight={950} mt={1}>
                        {formatNumber(notificationCount)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        thông báo mới
                      </Typography>
                    </Box>
                    <Box sx={s.miniStat('#4F8EF7')}>
                      <MailOutlineOutlined color="primary" />
                      <Typography variant="h6" fontWeight={950} mt={1}>
                        {formatNumber(messageCount)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        tin nhắn mới
                      </Typography>
                    </Box>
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
