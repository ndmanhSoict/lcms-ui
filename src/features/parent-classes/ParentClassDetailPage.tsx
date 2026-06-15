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
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import {
  getClassAssignments,
  getClassGrades,
  getClassSessions,
  getParentClasses,
} from './parent-classes.utils'
import { parentClassesStyles as s } from './parent-classes.styles'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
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

function getStatusLabel(status: string) {
  if (status === 'active') return 'Đang học'
  if (status === 'upcoming') return 'Sắp mở'
  if (status === 'closed' || status === 'completed') return 'Đã kết thúc'
  return status || 'Đang học'
}

function getClassTypeLabel(classType: string) {
  return classType === 'course' ? 'Khóa học' : 'Lớp định kỳ'
}

export function ParentClassDetailPage() {
  const navigate = useNavigate()
  const { classId } = useParams({ from: '/parent/classes/$classId' })

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const classes = useMemo(() => getParentClasses(children), [children])
  const classItem = classes.find((item) => item.id === classId)
  const classChildren = classItem?.children ?? []
  const sessions = getClassSessions(overviewQuery.data, classId)
  const assignments = getClassAssignments(overviewQuery.data, classId)
  const grades = classItem ? getClassGrades(overviewQuery.data, classItem) : []
  const attendanceTotal = classChildren.reduce((sum, child) => sum + child.attendanceLast30Days.total, 0)
  const attendancePresent = classChildren.reduce((sum, child) => sum + child.attendanceLast30Days.present, 0)
  const attendanceRate = attendanceTotal ? Math.round((attendancePresent / attendanceTotal) * 1000) / 10 : 0

  if (overviewQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (overviewQuery.isError) return <Alert severity="error">Chưa tải được chi tiết lớp học.</Alert>
  if (!classItem) return <Alert severity="warning">Không tìm thấy lớp học trong danh sách của con.</Alert>

  const metrics = [
    { label: 'Học sinh của bạn', value: classChildren.length, icon: ChildCareOutlined, color: '#F97316' },
    { label: 'Sĩ số lớp', value: classItem.studentCount, icon: GroupsOutlined, color: '#4F8EF7' },
    { label: 'Lịch liên quan', value: sessions.length, icon: CalendarMonthOutlined, color: '#7C3AED' },
    { label: 'Bài tập mở', value: assignments.length, icon: AssignmentOutlined, color: '#F59E0B' },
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
                onClick={() => navigate({ to: '/parent/classes' })}
                sx={{ color: 'common.white', px: 0, fontWeight: 900 }}
              >
                Danh sách lớp
              </Button>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                {classItem.name}
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                {classItem.code || 'N/A'} · {classItem.subjectName} · {classItem.teacherName}
              </Typography>
            </Box>
          </Stack>
          <Chip icon={<MenuBookOutlined />} label={getStatusLabel(classItem.status)} sx={s.heroChip} />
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
                  <Typography variant="h5" fontWeight={950}>
                    {formatNumber(metric.value)}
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
                <MenuBookOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Thông tin lớp học
                </Typography>
              </Box>
              <Chip size="small" label={getClassTypeLabel(classItem.classType)} />
            </Box>

            <Box sx={s.infoGrid}>
              <Box sx={s.listItem('#4F8EF7')}>
                <Typography variant="body2" color="text.secondary">Môn học</Typography>
                <Typography variant="h6" fontWeight={950}>{classItem.subjectName}</Typography>
              </Box>
              <Box sx={s.listItem('#10B981')}>
                <Typography variant="body2" color="text.secondary">Giáo viên</Typography>
                <Typography variant="h6" fontWeight={950}>{classItem.teacherName}</Typography>
              </Box>
              <Box sx={s.listItem('#F97316')}>
                <Typography variant="body2" color="text.secondary">Sĩ số</Typography>
                <Typography variant="h6" fontWeight={950}>
                  {formatNumber(classItem.studentCount)}
                  {classItem.maxStudents ? ` / ${formatNumber(classItem.maxStudents)}` : ''}
                </Typography>
              </Box>
              <Box sx={s.listItem('#7C3AED')}>
                <Typography variant="body2" color="text.secondary">Học phí</Typography>
                <Typography variant="h6" fontWeight={950}>{formatCurrency(classItem.tuitionFee)}</Typography>
              </Box>
            </Box>

            {classItem.description && (
              <Typography variant="body2" color="text.secondary" mt={2}>
                {classItem.description}
              </Typography>
            )}
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <CalendarMonthOutlined color="secondary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Lịch học cố định
                </Typography>
              </Box>
            </Box>

            {classItem.weeklySchedule.length ? (
              <Stack spacing={1.5}>
                {classItem.weeklySchedule.map((slot, index) => (
                  <Box key={`${slot.dayOfWeek}-${slot.startTime}-${index}`} sx={s.listItem(index % 2 ? '#7C3AED' : '#4F8EF7')}>
                    <Typography variant="subtitle2" fontWeight={950}>
                      {slot.dayOfWeek === null ? 'Ngày học' : ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][slot.dayOfWeek]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {slot.startTime || '--:--'} - {slot.endTime || '--:--'}
                      {slot.roomCode ? ` · Phòng ${slot.roomCode}` : ''}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <CalendarMonthOutlined color="secondary" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa cập nhật lịch cố định
                </Typography>
              </Box>
            )}
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <ChildCareOutlined color="warning" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Học sinh của bạn trong lớp
                </Typography>
              </Box>
            </Box>

            <Stack spacing={1.5}>
              {classChildren.map((child) => (
                <Box key={child.id} sx={s.listItem('#F97316')}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                    <Box minWidth={0}>
                      <Typography variant="subtitle2" fontWeight={950}>
                        {child.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {child.userCode || 'N/A'} · {child.grade ? `Lớp ${child.grade}` : 'Chưa cập nhật khối'}
                      </Typography>
                    </Box>
                    <Chip size="small" label={`${child.attendanceLast30Days.attendanceRate}% chuyên cần`} />
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Paper>

          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <CalendarMonthOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Buổi học liên quan
                </Typography>
              </Box>
            </Box>

            {sessions.length ? (
              <Stack spacing={1.5}>
                {sessions.slice(0, 8).map((session, index) => (
                  <Box key={`${session.id}-${session.startTime}`} sx={s.listItem(index % 2 ? '#10B981' : '#4F8EF7')}>
                    <Typography variant="subtitle2" fontWeight={950}>
                      {formatDateTime(session.sessionDate)} · {session.startTime} - {session.endTime}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {session.topic}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <CalendarMonthOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có buổi học sắp tới
                </Typography>
              </Box>
            )}
          </Paper>
        </Stack>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <AutoStoriesOutlined color="success" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Tiến độ lớp
                </Typography>
              </Box>
            </Box>

            <Stack spacing={2}>
              <Box>
                <Stack direction="row" justifyContent="space-between" gap={1}>
                  <Typography variant="body2" color="text.secondary" fontWeight={850}>
                    Chuyên cần của con trong lớp
                  </Typography>
                  <Typography variant="body2" fontWeight={950}>{attendanceRate}%</Typography>
                </Stack>
                <Box sx={s.progressTrack} mt={1}>
                  <Box sx={s.progressFill(attendanceRate, '#10B981')} />
                </Box>
              </Box>

              {classItem.classType === 'course' && classItem.totalSessions > 0 && (
                <Box>
                  <Stack direction="row" justifyContent="space-between" gap={1}>
                    <Typography variant="body2" color="text.secondary" fontWeight={850}>
                      Buổi học hoàn thành
                    </Typography>
                    <Typography variant="body2" fontWeight={950}>
                      {formatNumber(classItem.completedSessions)}/{formatNumber(classItem.totalSessions)}
                    </Typography>
                  </Stack>
                  <Box sx={s.progressTrack} mt={1}>
                    <Box
                      sx={s.progressFill((classItem.completedSessions / classItem.totalSessions) * 100, '#4F8EF7')}
                    />
                  </Box>
                </Box>
              )}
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

            {assignments.length ? (
              <Stack spacing={1.5}>
                {assignments.slice(0, 6).map((assignment) => (
                  <Box key={assignment.id} sx={s.listItem('#F59E0B')}>
                    <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                      {assignment.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {assignment.assignmentType} · Hạn {formatDateTime(assignment.dueDate)}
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
                  Điểm mới trong lớp
                </Typography>
              </Box>
            </Box>

            {grades.length ? (
              <Stack spacing={1.5}>
                {grades.slice(0, 6).map((grade) => (
                  <Box key={grade.id} sx={s.listItem('#10B981')}>
                    <Stack direction="row" justifyContent="space-between" gap={1}>
                      <Box minWidth={0}>
                        <Typography variant="subtitle2" fontWeight={950} noWrap>
                          {grade.studentName}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {grade.academicPeriod} · {formatDate(grade.publishedAt)}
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
                  Chi phí lớp
                </Typography>
              </Box>
            </Box>
            <Box sx={s.listItem('#F97316')}>
              <Typography variant="body2" color="text.secondary" fontWeight={850}>
                Mức phí tham khảo
              </Typography>
              <Typography variant="h5" fontWeight={950}>
                {formatCurrency(classItem.tuitionFee)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {classItem.classType === 'course' ? 'Theo khóa học' : 'Theo buổi học'}
              </Typography>
            </Box>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
