import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { parentChildrenStyles as s } from './parent-children.styles'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN').format(date)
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
  }).format(date)
}

export function ParentChildDetailPage() {
  const navigate = useNavigate()
  const { studentId } = useParams({ from: '/parent/children/$studentId' })

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const overview = overviewQuery.data
  const child = overview?.children.find((item) => item.id === studentId)
  const activeClasses = child?.activeClasses ?? []
  const classIds = useMemo(() => new Set(activeClasses.map((item) => item.id)), [activeClasses])
  const childGrades = overview?.grades.latestPublished.filter((grade) => grade.studentId === studentId) ?? []
  const childAssignments = classIds.size
    ? overview?.assignments.activeVisible.filter((assignment) => classIds.has(assignment.classId)) ?? []
    : []
  const childSessions = classIds.size
    ? [
        ...(overview?.schedule.todaySessions ?? []),
        ...(overview?.schedule.upcomingSessions ?? []),
      ].filter((session) => classIds.has(session.classId))
    : []

  if (overviewQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (overviewQuery.isError) {
    return <Alert severity="error">Chưa tải được thông tin học sinh. Vui lòng thử lại sau.</Alert>
  }

  if (!child) {
    return (
      <Alert severity="warning">
        Không tìm thấy học sinh trong danh sách phụ huynh đang theo dõi.
      </Alert>
    )
  }

  const metrics = [
    { label: 'Lớp đang học', value: formatNumber(child.activeClassCount), icon: MenuBookOutlined, color: '#4F8EF7' },
    { label: 'Chuyên cần', value: formatPercent(child.attendanceLast30Days.attendanceRate), icon: TrendingUpOutlined, color: '#10B981' },
    { label: 'Có mặt', value: formatNumber(child.attendanceLast30Days.present), icon: CheckCircleOutlineOutlined, color: '#10B981' },
    { label: 'Vắng', value: formatNumber(child.attendanceLast30Days.absent), icon: FactCheckOutlined, color: '#EF4444' },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <SchoolOutlined />
            </Box>
            <Box minWidth={0}>
              <Button
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate({ to: '/parent/children' })}
                sx={{ color: 'common.white', px: 0, fontWeight: 900 }}
              >
                Danh sách học sinh
              </Button>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                {child.fullName}
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                {child.userCode || 'Chưa có mã'} · {child.grade ? `Lớp ${child.grade}` : 'Chưa cập nhật khối'} · {child.schoolName || 'Chưa cập nhật trường'}
              </Typography>
            </Box>
          </Stack>
          <Chip
            icon={<ChildCareOutlined />}
            label="Hồ sơ chi tiết"
            sx={{
              height: 36,
              borderRadius: 2,
              bgcolor: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.32)',
              color: 'common.white',
              fontWeight: 900,
              '& .MuiChip-icon': { color: 'common.white' },
            }}
          />
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={s.iconBox(metric.color)}>
                  <Icon />
                </Box>
                <Box minWidth={0}>
                  <Typography variant="body2" color="text.secondary" fontWeight={850}>
                    {metric.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {metric.value}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.detailGrid}>
        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <ChildCareOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Thông tin cá nhân
                </Typography>
              </Box>
            </Box>

            <Box sx={s.infoGrid}>
              <Box sx={s.listItem('#F97316')}>
                <Typography variant="body2" color="text.secondary">Mã học sinh</Typography>
                <Typography variant="h6" fontWeight={950}>{child.userCode || '-'}</Typography>
              </Box>
              <Box sx={s.listItem('#4F8EF7')}>
                <Typography variant="body2" color="text.secondary">Ngày sinh</Typography>
                <Typography variant="h6" fontWeight={950}>{formatDate(child.dateOfBirth)}</Typography>
              </Box>
              <Box sx={s.listItem('#10B981')}>
                <Typography variant="body2" color="text.secondary">Trường học</Typography>
                <Typography variant="h6" fontWeight={950}>{child.schoolName || '-'}</Typography>
              </Box>
              <Box sx={s.listItem('#7C3AED')}>
                <Typography variant="body2" color="text.secondary">Số điện thoại</Typography>
                <Typography variant="h6" fontWeight={950}>{child.phone || '-'}</Typography>
              </Box>
            </Box>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <MenuBookOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Lớp đang học
                </Typography>
              </Box>
              <Chip size="small" label={`${formatNumber(activeClasses.length)} lớp`} />
            </Box>

            {activeClasses.length ? (
              <Stack spacing={1.5}>
                {activeClasses.map((classItem, index) => {
                  const color = ['#4F8EF7', '#10B981', '#F59E0B', '#7C3AED'][index % 4]
                  return (
                    <Box key={classItem.id || `${classItem.name}-${index}`} sx={s.listItem(color)}>
                      <Stack direction="row" spacing={1.5} alignItems="flex-start">
                        <Box sx={s.iconBox(color)}>
                          <MenuBookOutlined />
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
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <MenuBookOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có lớp đang học
                </Typography>
              </Box>
            )}
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <CalendarMonthOutlined color="secondary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Lịch học liên quan
                </Typography>
              </Box>
            </Box>

            {childSessions.length ? (
              <Stack spacing={1.5}>
                {childSessions.slice(0, 6).map((session, index) => (
                  <Box key={`${session.id}-${session.startTime}`} sx={s.listItem(index % 2 ? '#7C3AED' : '#4F8EF7')}>
                    <Typography variant="subtitle2" fontWeight={950}>
                      {formatDateTime(session.sessionDate)} · {session.startTime} - {session.endTime}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {session.className} · {session.topic}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <CalendarMonthOutlined color="secondary" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có lịch học liên quan
                </Typography>
              </Box>
            )}
          </Paper>
        </Stack>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <TrendingUpOutlined color="success" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Chuyên cần 30 ngày
                </Typography>
              </Box>
            </Box>

            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between" gap={1}>
                  <Typography variant="body2" color="text.secondary" fontWeight={850}>
                    Tỉ lệ có mặt
                  </Typography>
                  <Typography variant="body2" fontWeight={950}>
                    {formatPercent(child.attendanceLast30Days.attendanceRate)}
                  </Typography>
                </Stack>
                <Box sx={s.progressTrack} mt={1}>
                  <Box sx={s.progressFill(child.attendanceLast30Days.attendanceRate, '#10B981')} />
                </Box>
              </Box>

              <Box sx={s.infoGrid}>
                <Box sx={s.listItem('#10B981')}>
                  <CheckCircleOutlineOutlined color="success" />
                  <Typography variant="h6" fontWeight={950} mt={1}>
                    {formatNumber(child.attendanceLast30Days.present)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">buổi có mặt</Typography>
                </Box>
                <Box sx={s.listItem('#EF4444')}>
                  <FactCheckOutlined color="error" />
                  <Typography variant="h6" fontWeight={950} mt={1}>
                    {formatNumber(child.attendanceLast30Days.absent)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">buổi vắng</Typography>
                </Box>
              </Box>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <AssignmentOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Bài tập đang mở
                </Typography>
              </Box>
            </Box>

            {childAssignments.length ? (
              <Stack spacing={1.5}>
                {childAssignments.slice(0, 5).map((assignment) => (
                  <Box key={assignment.id} sx={s.listItem('#F97316')}>
                    <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                      {assignment.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {assignment.className} · Hạn {formatDateTime(assignment.dueDate)}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <AssignmentOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có bài tập đang mở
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

            {childGrades.length ? (
              <Stack spacing={1.5}>
                {childGrades.slice(0, 5).map((grade) => (
                  <Box key={grade.id} sx={s.listItem('#10B981')}>
                    <Stack direction="row" justifyContent="space-between" gap={1}>
                      <Box minWidth={0}>
                        <Typography variant="subtitle2" fontWeight={950} noWrap>
                          {grade.subjectName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {grade.className} · {grade.academicPeriod}
                        </Typography>
                      </Box>
                      <Typography variant="h6" fontWeight={950}>
                        {grade.score ?? '--'}
                      </Typography>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <GradeOutlined color="success" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có điểm đã công bố
                </Typography>
              </Box>
            )}
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <PaymentsOutlined color="info" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Học phí gia đình
                </Typography>
              </Box>
            </Box>

            <Box sx={s.listItem('#F59E0B')}>
              <Typography variant="body2" color="text.secondary" fontWeight={850}>
                Cần thanh toán
              </Typography>
              <Typography variant="h5" fontWeight={950}>
                {formatCurrency(overview?.finance.unpaidAmount ?? 0)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatNumber(overview?.finance.unpaidInvoices ?? 0)} hóa đơn chưa tất toán
              </Typography>
            </Box>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
