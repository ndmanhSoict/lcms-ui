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
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { getTeacherClassOptions, getTeacherSessions } from './teacher-teaching.api'
import { teacherTeachingStyles as s } from './teacher-teaching.styles'
import type { SessionItem } from '@/features/branch-sessions/types'

type ViewMode = 'list' | 'card'

const EMPTY_SESSIONS: SessionItem[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(new Date(value))
}

function toDateInput(value: Date) {
  return value.toISOString().slice(0, 10)
}

function statusChip(session: SessionItem) {
  const label = {
    scheduled: 'Đã lên lịch',
    ongoing: 'Đang diễn ra',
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

function attendanceChip(session: SessionItem) {
  return (
    <Chip
      size="small"
      color={session.attendanceStatus === 'submitted' ? 'success' : 'default'}
      label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'}
    />
  )
}

export function TeacherSessionsPage() {
  const navigate = useNavigate()
  const teacherId = useAuthStore((state) => state.user?.id)
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [page, setPage] = useState(1)
  const [classId, setClassId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const classesQuery = useQuery({
    queryKey: ['teacher', 'class-options', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })

  const sessionsQuery = useQuery({
    queryKey: ['teacher', 'sessions', { teacherId, page, classId, from, to }],
    enabled: Boolean(teacherId),
    queryFn: () =>
      getTeacherSessions({
        teacherId: teacherId ?? '',
        page,
        limit: 10,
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
      scheduled: sessions.filter((item) => item.status === 'scheduled').length,
      completed: sessions.filter((item) => item.status === 'completed').length,
      pendingAttendance: sessions.filter((item) => item.attendanceStatus === 'pending').length,
    }),
    [sessions, meta?.totalItems],
  )

  const metrics = [
    { label: 'Tổng tiết học', value: summary.total, icon: CalendarMonthOutlined, color: '#4F8EF7' },
    { label: 'Đã lên lịch', value: summary.scheduled, icon: ScheduleOutlined, color: '#7C3AED' },
    { label: 'Hoàn thành', value: summary.completed, icon: TaskAltOutlined, color: '#10B981' },
    { label: 'Chờ điểm danh', value: summary.pendingAttendance, icon: FactCheckOutlined, color: '#F59E0B' },
  ]

  const goDetail = (session: SessionItem) => {
    navigate({ to: '/teacher/sessions/$sessionId', params: { sessionId: session.id } })
  }

  const renderSessionMeta = (session: SessionItem) => (
    <Box sx={s.infoGrid}>
      <Typography variant="body2" color="text.secondary">
        Lớp: <strong>{session.className}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Thời gian: <strong>{session.startTime} - {session.endTime}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Chủ đề: <strong>{session.topic || '-'}</strong>
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Mã lớp: <strong>{session.classCode || '-'}</strong>
      </Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#4F8EF7')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <EventAvailableOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Lịch giảng dạy
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Tiết học của tôi
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Xem toàn bộ tiết học theo lớp, lọc theo ngày và mở chi tiết để cập nhật thông tin buổi học.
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
          <PendingActionsOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={900} mt={1}>
            Chưa có tiết học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Thử đổi lớp hoặc khoảng ngày để xem lịch khác.
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {sessions.map((session) => (
            <Paper key={session.id} elevation={0} sx={s.itemCard('#4F8EF7')} onClick={() => goDetail(session)}>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                  <Box component="span" sx={s.codeBadge('#4F8EF7')}>
                    {formatDate(session.sessionDate)}
                  </Box>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {statusChip(session)}
                    {attendanceChip(session)}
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
                {renderSessionMeta(session)}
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
                  <TableCell>Tiết học</TableCell>
                  <TableCell>Lớp</TableCell>
                  <TableCell>Chủ đề</TableCell>
                  <TableCell>Điểm danh</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id} hover sx={s.clickableRow} onClick={() => goDetail(session)}>
                    <TableCell>
                      <Typography fontWeight={900}>{formatDate(session.sessionDate)}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {session.startTime} - {session.endTime}
                      </Typography>
                    </TableCell>
                    <TableCell>{session.className}</TableCell>
                    <TableCell>{session.topic || '-'}</TableCell>
                    <TableCell>{attendanceChip(session)}</TableCell>
                    <TableCell>{statusChip(session)}</TableCell>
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
            {numberFormatter.format(meta.totalItems)} tiết học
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
