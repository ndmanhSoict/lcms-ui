import { useMemo, useState } from 'react'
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
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import Diversity1Outlined from '@mui/icons-material/Diversity1Outlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import MailOutlineOutlined from '@mui/icons-material/MailOutlineOutlined'
import NotificationsActiveOutlined from '@mui/icons-material/NotificationsActiveOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TipsAndUpdatesOutlined from '@mui/icons-material/TipsAndUpdatesOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import { getParentOverview } from './parent-dashboard.api'
import { parentDashboardStyles as s } from './parent-dashboard.styles'
import type {
  ParentAssignmentItem,
  ParentChildItem,
  ParentGradeItem,
  ParentOverviewData,
  ParentSessionItem,
} from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Sắp học',
  ongoing: 'Đang học',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
  active: 'Đang mở',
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
  if (!date) return 'Chưa có hạn'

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

function getAverageAttendance(children: ParentChildItem[]) {
  if (!children.length) return 0
  const total = children.reduce((sum, child) => sum + child.attendanceLast30Days.attendanceRate, 0)
  return Math.round((total / children.length) * 10) / 10
}

function getParentFocus(overview?: ParentOverviewData) {
  if (!overview) return 'Theo dõi việc học của con trong một không gian gọn gàng.'
  if (overview.finance.unpaidInvoices > 0) {
    return 'Có học phí cần theo dõi. Phụ huynh có thể kiểm tra số tiền, lịch học và cập nhật mới trong cùng một màn hình.'
  }
  if (overview.schedule.todaySessions.length > 0) {
    return 'Hôm nay có lịch học. Hãy xem giờ học, lớp học và các nhắc việc quan trọng cho con.'
  }
  if (overview.assignments.activeVisible.length > 0) {
    return 'Có bài tập đang mở. Đây là thời điểm tốt để nhắc con hoàn thành đúng hạn.'
  }
  return 'Mọi thứ đang nhẹ nhàng. Phụ huynh có thể xem nhanh chuyên cần, điểm mới và thông báo từ trung tâm.'
}

function SessionList({
  emptyText,
  sessions,
}: {
  emptyText: string
  sessions: ParentSessionItem[]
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
                {formatSessionDay(session.sessionDate)} · {session.subjectName}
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

function AssignmentList({ assignments }: { assignments: ParentAssignmentItem[] }) {
  if (!assignments.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1}>
          <CheckCircleOutlineOutlined color="success" />
          <Typography variant="body2" color="text.secondary">
            Chưa có bài tập đang mở cho phụ huynh theo dõi.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack spacing={1.5}>
      {assignments.slice(0, 5).map((assignment, index) => {
        const color = ['#F97316', '#7C3AED', '#4F8EF7', '#10B981'][index % 4]

        return (
          <Box key={`${assignment.id}-${assignment.title}`} sx={s.assignmentItem(color)}>
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Box sx={s.metricIcon(color)}>
                <AssignmentOutlined />
              </Box>
              <Box minWidth={0} flex={1}>
                <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere', pr: 3 }}>
                  {assignment.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {assignment.className} · {assignment.assignmentType}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Hạn nộp: {formatDueDate(assignment.dueDate)}
                  {assignment.maxScore ? ` · ${formatNumber(assignment.maxScore)} điểm` : ''}
                </Typography>
              </Box>
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

function GradeList({ grades }: { grades: ParentGradeItem[] }) {
  if (!grades.length) {
    return (
      <Box sx={s.emptyState}>
        <Typography variant="body2" color="text.secondary">
          Chưa có điểm đã công bố.
        </Typography>
      </Box>
    )
  }

  return (
    <Stack spacing={1.5}>
      {grades.slice(0, 4).map((grade, index) => {
        const color = ['#10B981', '#4F8EF7', '#F59E0B', '#7C3AED'][index % 4]

        return (
          <Box key={`${grade.id}-${grade.studentId}-${grade.academicPeriod}`} sx={s.actionItem(color)}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={s.scoreBadge(color)}>
                <Typography variant="subtitle1" fontWeight={950}>
                  {grade.score ?? '--'}
                </Typography>
              </Box>
              <Box minWidth={0}>
                <Typography variant="subtitle2" fontWeight={950} noWrap>
                  {grade.subjectName}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap>
                  {grade.studentName} · {grade.className}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {grade.academicPeriod} · {formatDateTime(grade.publishedAt)}
                </Typography>
              </Box>
            </Stack>
          </Box>
        )
      })}
    </Stack>
  )
}

export function ParentDashboardPage() {
  const user = useAuthStore((state) => state.user)
  const [selectedChildId, setSelectedChildId] = useState<string>('')

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const overview = overviewQuery.data
  const children = overview?.children ?? []
  const selectedChild = children.find((child) => child.id === selectedChildId) ?? children[0]
  const parentName = overview?.profile?.fullName ?? user?.fullName ?? 'phụ huynh'
  const averageAttendance = getAverageAttendance(children)
  const notificationCount = overview?.communication.unreadNotifications ?? 0
  const messageCount = overview?.communication.unreadMessages ?? 0
  const activeClassCount = children.reduce((sum, child) => sum + child.activeClassCount, 0)

  const metrics = useMemo(
    () => [
      {
        label: 'Con đang theo dõi',
        value: formatNumber(children.length),
        helper: `${formatNumber(activeClassCount)} lớp đang học`,
        icon: ChildCareOutlined,
        color: '#F97316',
      },
      {
        label: 'Lịch học hôm nay',
        value: formatNumber(overview?.schedule.todaySessions.length ?? 0),
        helper: `${formatNumber(overview?.schedule.upcomingSessions.length ?? 0)} buổi trong 7 ngày tới`,
        icon: EventAvailableOutlined,
        color: '#4F8EF7',
      },
      {
        label: 'Chuyên cần trung bình',
        value: formatPercent(averageAttendance),
        helper: 'Tổng hợp 30 ngày gần nhất',
        icon: TrendingUpOutlined,
        color: '#10B981',
      },
      {
        label: 'Học phí cần xử lý',
        value: formatCurrency(overview?.finance.unpaidAmount ?? 0),
        helper: `${formatNumber(overview?.finance.unpaidInvoices ?? 0)} hóa đơn chưa tất toán`,
        icon: AccountBalanceWalletOutlined,
        color: '#F59E0B',
      },
    ],
    [activeClassCount, averageAttendance, children.length, overview],
  )

  const actionItems = [
    {
      label: 'Bài tập đang mở',
      value: overview?.assignments.activeVisible.length ?? 0,
      helper: 'Nhắc con hoàn thành trước hạn nộp.',
      icon: PendingActionsOutlined,
      color: '#F97316',
    },
    {
      label: 'Thông báo mới',
      value: notificationCount,
      helper: 'Cập nhật từ trung tâm và lớp học.',
      icon: NotificationsActiveOutlined,
      color: '#7C3AED',
    },
    {
      label: 'Tin nhắn mới',
      value: messageCount,
      helper: 'Trao đổi với giáo viên và vận hành.',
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
            <Typography variant="caption" fontWeight={850}>
              Cập nhật: {formatDateTime(overview?.asOf)}
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Góc đồng hành học tập của {parentName}
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            {getParentFocus(overview)}
          </Typography>

          <Box sx={s.heroPills}>
            <Chip
              icon={<FamilyRestroomOutlined />}
              label={`${formatNumber(children.length)} hồ sơ con`}
              sx={s.heroPill}
            />
            <Chip
              icon={<FactCheckOutlined />}
              label={`${formatPercent(averageAttendance)} chuyên cần`}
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
            <Diversity1Outlined />
          </Box>
          <Box>
            <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}>
              Nhịp học gia đình
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {formatNumber(overview?.schedule.todaySessions.length ?? 0)} buổi hôm nay
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
            {overview?.finance.unpaidInvoices
              ? `${formatNumber(overview.finance.unpaidInvoices)} hóa đơn cần phụ huynh kiểm tra.`
              : 'Tài chính ổn, phụ huynh có thể tập trung theo dõi lịch học và điểm mới.'}
          </Typography>
        </Stack>
      </Paper>

      {overviewQuery.isError && (
        <Alert severity="error">
          Chưa tải được tổng quan phụ huynh. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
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
                    <ChildCareOutlined color="warning" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Hồ sơ con
                    </Typography>
                  </Box>
                  <Chip size="small" label={`${formatNumber(children.length)} hồ sơ`} sx={s.statusChip('#F97316')} />
                </Box>

                {children.length ? (
                  <Box sx={s.childGrid}>
                    {children.map((child, index) => {
                      const color = ['#F97316', '#4F8EF7', '#10B981', '#7C3AED'][index % 4]
                      const selected = child.id === selectedChild?.id

                      return (
                        <Box
                          key={child.id || child.fullName}
                          sx={s.childCard(color, selected)}
                          onClick={() => setSelectedChildId(child.id)}
                        >
                          <Stack direction="row" spacing={1.5} alignItems="flex-start">
                            <Box sx={s.metricIcon(color)}>
                              <SchoolOutlined />
                            </Box>
                            <Box minWidth={0} flex={1}>
                              <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                                {child.fullName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" noWrap>
                                {child.userCode || 'Chưa có mã'} · {child.grade ? `Lớp ${child.grade}` : 'Chưa có khối'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {child.schoolName || 'Chưa cập nhật trường'}
                              </Typography>
                              <Box mt={1.25}>
                                <Stack direction="row" justifyContent="space-between" gap={1}>
                                  <Typography variant="caption" color="text.secondary" fontWeight={850}>
                                    Chuyên cần
                                  </Typography>
                                  <Typography variant="caption" fontWeight={950}>
                                    {formatPercent(child.attendanceLast30Days.attendanceRate)}
                                  </Typography>
                                </Stack>
                                <Box sx={s.progressTrack} mt={0.75}>
                                  <Box sx={s.progressFill(child.attendanceLast30Days.attendanceRate, color)} />
                                </Box>
                              </Box>
                            </Box>
                          </Stack>
                        </Box>
                      )
                    })}
                  </Box>
                ) : (
                  <Box sx={s.emptyState}>
                    <Typography variant="body2" color="text.secondary">
                      Tài khoản phụ huynh chưa được liên kết với học sinh nào.
                    </Typography>
                  </Box>
                )}
              </Paper>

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
                            <Typography variant="body2" color="text.secondary" fontWeight={850}>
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
                    <AssignmentOutlined color="warning" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Bài tập cần theo dõi
                    </Typography>
                  </Box>
                </Box>
                <AssignmentList assignments={overview?.assignments.activeVisible ?? []} />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <TrendingUpOutlined color="success" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Chuyên cần của {selectedChild?.fullName ?? 'con'}
                    </Typography>
                  </Box>
                </Box>

                {selectedChild ? (
                  <Stack spacing={2.25}>
                    <Box>
                      <Stack direction="row" justifyContent="space-between" gap={1}>
                        <Typography variant="body2" color="text.secondary" fontWeight={850}>
                          Tỉ lệ có mặt
                        </Typography>
                        <Typography variant="body2" fontWeight={950}>
                          {formatPercent(selectedChild.attendanceLast30Days.attendanceRate)}
                        </Typography>
                      </Stack>
                      <Box sx={s.progressTrack} mt={1}>
                        <Box sx={s.progressFill(selectedChild.attendanceLast30Days.attendanceRate, '#10B981')} />
                      </Box>
                    </Box>

                    <Box sx={s.miniGrid}>
                      <Box sx={s.actionItem('#10B981')}>
                        <CheckCircleOutlineOutlined color="success" />
                        <Typography variant="h6" fontWeight={950} mt={1}>
                          {formatNumber(selectedChild.attendanceLast30Days.present)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          buổi có mặt
                        </Typography>
                      </Box>
                      <Box sx={s.actionItem('#EF4444')}>
                        <CalendarMonthOutlined color="error" />
                        <Typography variant="h6" fontWeight={950} mt={1}>
                          {formatNumber(selectedChild.attendanceLast30Days.absent)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          buổi vắng
                        </Typography>
                      </Box>
                    </Box>
                  </Stack>
                ) : (
                  <Box sx={s.emptyState}>
                    <Typography variant="body2" color="text.secondary">
                      Chọn một hồ sơ con để xem chuyên cần.
                    </Typography>
                  </Box>
                )}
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
                <GradeList grades={overview?.grades.latestPublished ?? []} />
              </Paper>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <PaymentsOutlined color="info" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      Học phí và liên lạc
                    </Typography>
                  </Box>
                </Box>

                <Stack spacing={1.5}>
                  <Box sx={s.actionItem('#F59E0B')}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <AccountBalanceWalletOutlined color="warning" />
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
                    <Box sx={s.actionItem('#7C3AED')}>
                      <NotificationsActiveOutlined color="secondary" />
                      <Typography variant="h6" fontWeight={950} mt={1}>
                        {formatNumber(notificationCount)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        thông báo mới
                      </Typography>
                    </Box>
                    <Box sx={s.actionItem('#4F8EF7')}>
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
