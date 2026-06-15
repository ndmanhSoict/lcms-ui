import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material'
import AccessTimeOutlined from '@mui/icons-material/AccessTimeOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined'
import ListRounded from '@mui/icons-material/ListRounded'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { AxiosError } from 'axios'
import { getTeacherClassOptions, getTeacherSessions } from '@/features/teacher-teaching/teacher-teaching.api'
import { teacherTeachingStyles as s } from '@/features/teacher-teaching/teacher-teaching.styles'
import { useAuthStore } from '@/stores/authStore'
import type { SessionItem } from '@/features/branch-sessions/types'

type ViewMode = 'list' | 'card'

const EMPTY_SESSIONS: SessionItem[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Không tải được dữ liệu điểm danh.'
  }
  if (error instanceof Error) return error.message
  return 'Không tải được dữ liệu điểm danh.'
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(new Date(value))
}

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10)
}

function attendanceChip(session: SessionItem) {
  return (
    <Chip
      size="small"
      color={session.attendanceStatus === 'submitted' ? 'success' : 'warning'}
      icon={session.attendanceStatus === 'submitted' ? <CheckCircleOutlineOutlined /> : <PendingActionsOutlined />}
      label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chờ điểm danh'}
    />
  )
}

function sessionStatusChip(session: SessionItem) {
  const label = {
    scheduled: 'Đã lên lịch',
    ongoing: 'Đang học',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }[session.status]

  return (
    <Chip
      size="small"
      color={session.status === 'completed' ? 'success' : session.status === 'cancelled' ? 'default' : 'primary'}
      label={label}
    />
  )
}

export function TeacherAttendancePage() {
  const navigate = useNavigate()
  const teacherId = useAuthStore((state) => state.user?.id)
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [page, setPage] = useState(1)
  const [classId, setClassId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const classesQuery = useQuery({
    queryKey: ['teacher', 'attendance', 'class-options', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })

  const sessionsQuery = useQuery({
    queryKey: ['teacher', 'attendance', 'sessions', { teacherId, page, classId, from, to }],
    enabled: Boolean(teacherId),
    queryFn: () =>
      getTeacherSessions({
        teacherId: teacherId ?? '',
        page,
        limit: 50,
        classId: classId || undefined,
        from: from || undefined,
        to: to || undefined,
      }),
  })

  const classes = classesQuery.data ?? []
  const sessions = sessionsQuery.data?.data ?? EMPTY_SESSIONS
  const meta = sessionsQuery.data?.meta

  const summary = useMemo(
    () => ({
      total: meta?.totalItems ?? sessions.length,
      pending: sessions.filter((item) => item.attendanceStatus === 'pending').length,
      submitted: sessions.filter((item) => item.attendanceStatus === 'submitted').length,
      today: sessions.filter((item) => formatDate(item.sessionDate) === formatDate(new Date().toISOString())).length,
    }),
    [sessions, meta?.totalItems],
  )

  const metrics = [
    { label: 'Buổi học', value: summary.total, icon: CalendarMonthOutlined, color: '#4F8EF7' },
    { label: 'Chờ xử lý', value: summary.pending, icon: PendingActionsOutlined, color: '#F59E0B' },
    { label: 'Đã nộp', value: summary.submitted, icon: CheckCircleOutlineOutlined, color: '#10B981' },
    { label: 'Hôm nay', value: summary.today, icon: AccessTimeOutlined, color: '#7C3AED' },
  ]

  const goAttendance = (session: SessionItem) => {
    navigate({ to: '/teacher/attendance/$sessionId', params: { sessionId: session.id } })
  }

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#10B981')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <HowToRegOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Điểm danh lớp học
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Quản lý điểm danh buổi học
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Chọn tiết học để điểm danh học sinh, theo dõi buổi đang chờ xử lý và chỉnh sửa nhanh khi cần.
              </Typography>
            </Box>
          </Stack>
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
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={800}>
                    {metric.label}
                  </Typography>
                  <Typography variant="h5" fontWeight={950}>
                    {numberFormatter.format(metric.value)}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.toolbar}>
        <Box sx={s.toolbarLeft}>
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Lớp học</InputLabel>
            <Select
              value={classId}
              label="Lớp học"
              onChange={(event) => {
                setClassId(event.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">Tất cả lớp</MenuItem>
              {classes.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name} {item.code ? `· ${item.code}` : ''}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Từ ngày"
            type="date"
            size="small"
            value={from}
            onChange={(event) => {
              setFrom(event.target.value)
              setPage(1)
            }}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Đến ngày"
            type="date"
            size="small"
            value={to}
            onChange={(event) => {
              setTo(event.target.value)
              setPage(1)
            }}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="outlined"
            onClick={() => {
              const today = toDateInput(new Date())
              setFrom(today)
              setTo(today)
              setPage(1)
            }}
          >
            Hôm nay
          </Button>
        </Box>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_, value: ViewMode | null) => value && setViewMode(value)}
        >
          <ToggleButton value="list" aria-label="Xem dạng danh sách">
            <Tooltip title="Danh sách">
              <ListRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Xem dạng thẻ">
            <Tooltip title="Thẻ">
              <GridViewRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {(sessionsQuery.isError || classesQuery.isError) && (
        <Alert severity="error">{getErrorMessage(sessionsQuery.error ?? classesQuery.error)}</Alert>
      )}

      {sessionsQuery.isLoading || classesQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : sessions.length === 0 ? (
        <Box sx={s.emptyState}>
          <FactCheckOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={900} mt={1}>
            Chưa có buổi học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Đổi bộ lọc lớp hoặc khoảng ngày để xem các buổi cần điểm danh.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {sessions.map((session) => (
            <Paper key={session.id} elevation={0} sx={s.itemCard('#10B981')} onClick={() => goAttendance(session)}>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                  <Box component="span" sx={s.codeBadge(session.attendanceStatus === 'submitted' ? '#10B981' : '#F59E0B')}>
                    {formatDate(session.sessionDate)}
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap" justifyContent="flex-end">
                    {attendanceChip(session)}
                    {sessionStatusChip(session)}
                  </Stack>
                </Stack>
                <Box>
                  <Typography variant="h6" fontWeight={950}>
                    {session.className}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {session.startTime} - {session.endTime}
                  </Typography>
                </Box>
                <Box sx={s.infoGrid}>
                  <Typography variant="body2" color="text.secondary">
                    Chủ đề: <strong>{session.topic || '-'}</strong>
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Mã lớp: <strong>{session.classCode || '-'}</strong>
                  </Typography>
                </Box>
                <Button
                  variant={session.attendanceStatus === 'submitted' ? 'outlined' : 'contained'}
                  startIcon={<HowToRegOutlined />}
                  onClick={(event) => {
                    event.stopPropagation()
                    goAttendance(session)
                  }}
                >
                  {session.attendanceStatus === 'submitted' ? 'Xem / sửa điểm danh' : 'Điểm danh ngay'}
                </Button>
              </Stack>
            </Paper>
          ))}
        </Box>
      ) : (
        <Paper elevation={0} sx={s.tablePaper}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Buổi học</TableCell>
                  <TableCell>Lớp</TableCell>
                  <TableCell>Chủ đề</TableCell>
                  <TableCell>Điểm danh</TableCell>
                  <TableCell>Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id} hover sx={s.clickableRow} onClick={() => goAttendance(session)}>
                    <TableCell>
                      <Typography fontWeight={900}>{formatDate(session.sessionDate)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {session.startTime} - {session.endTime}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <SchoolOutlined fontSize="small" color="primary" />
                        <Typography fontWeight={800}>{session.className}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{session.topic || '-'}</TableCell>
                    <TableCell>{attendanceChip(session)}</TableCell>
                    <TableCell>
                      <Button size="small" startIcon={<HowToRegOutlined />}>
                        Mở
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {meta && meta.totalPages > 1 && (
        <Box sx={s.pagination}>
          <Typography variant="body2" color="text.secondary">
            {numberFormatter.format(meta.totalItems)} buổi học
          </Typography>
          <Pagination
            page={meta.currentPage}
            count={meta.totalPages}
            color="primary"
            onChange={(_, value) => setPage(value)}
          />
        </Box>
      )}
    </Stack>
  )
}
