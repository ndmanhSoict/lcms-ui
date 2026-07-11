import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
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
import AccessTimeRounded from '@mui/icons-material/AccessTimeRounded'
import AddRounded from '@mui/icons-material/AddRounded'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import CalendarMonthRounded from '@mui/icons-material/CalendarMonthRounded'
import CalendarViewWeekRounded from '@mui/icons-material/CalendarViewWeekRounded'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import EventAvailableRounded from '@mui/icons-material/EventAvailableRounded'
import EventBusyRounded from '@mui/icons-material/EventBusyRounded'
import FactCheckRounded from '@mui/icons-material/FactCheckRounded'
import FilterAltRounded from '@mui/icons-material/FilterAltRounded'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import MeetingRoomRounded from '@mui/icons-material/MeetingRoomRounded'
import MenuBookRounded from '@mui/icons-material/MenuBookRounded'
import PendingActionsRounded from '@mui/icons-material/PendingActionsRounded'
import PersonRounded from '@mui/icons-material/PersonRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import SchoolRounded from '@mui/icons-material/SchoolRounded'
import TodayRounded from '@mui/icons-material/TodayRounded'
import { AxiosError } from 'axios'
import { ManagementHero, ManagementMetricCard } from '@/components/management'
import { getClassroomOptions } from '@/features/branch-classrooms'
import { createSession, getClassOptions, getSessions } from './branch-sessions.api'
import { branchSessionsStyles as s } from './branch-sessions.styles'
import { SessionFormDialog } from './SessionFormDialog'
import type { SessionFormValues, SessionItem, SessionStatus } from './types'

type ViewMode = 'list' | 'card'

const EMPTY_SESSIONS: SessionItem[] = []
const EMPTY_FORM: SessionFormValues = {
  classId: '',
  roomId: '',
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: 'scheduled',
}
const numberFormatter = new Intl.NumberFormat('vi-VN')

const STATUS_CONFIG: Record<
  SessionStatus,
  { label: string; color: string; helper: string; icon: typeof EventAvailableRounded }
> = {
  scheduled: {
    label: 'Đã lên lịch',
    color: '#6D5DFB',
    helper: 'Tiết học đã được xếp lịch và chưa bắt đầu.',
    icon: EventAvailableRounded,
  },
  ongoing: {
    label: 'Đang diễn ra',
    color: '#0EA5E9',
    helper: 'Tiết học đang trong thời gian giảng dạy.',
    icon: AccessTimeRounded,
  },
  completed: {
    label: 'Hoàn thành',
    color: '#10B981',
    helper: 'Tiết học đã kết thúc.',
    icon: CheckCircleRounded,
  },
  cancelled: {
    label: 'Đã hủy',
    color: '#94A3B8',
    helper: 'Tiết học không còn diễn ra theo lịch.',
    icon: EventBusyRounded,
  },
}

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function parseSessionDate(value?: string) {
  if (!value) return null
  const [year, month, day] = value.slice(0, 10).split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

function formatDate(value?: string) {
  const date = parseSessionDate(value)
  if (!date) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(date)
}

function formatWeekday(value?: string) {
  const date = parseSessionDate(value)
  if (!date) return 'Chưa xác định'
  const label = new Intl.DateTimeFormat('vi-VN', { weekday: 'long' }).format(date)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function toDateInput(value: Date) {
  const year = value.getFullYear()
  const month = String(value.getMonth() + 1).padStart(2, '0')
  const day = String(value.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getWeekRange() {
  const today = new Date()
  const mondayOffset = (today.getDay() + 6) % 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - mondayOffset)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return { from: toDateInput(monday), to: toDateInput(sunday) }
}

function getSessionTimestamp(session: SessionItem) {
  return new Date(`${session.sessionDate.slice(0, 10)}T${session.startTime || '00:00'}`).getTime()
}

function statusChip(session: SessionItem) {
  const config = STATUS_CONFIG[session.status]
  const StatusIcon = config.icon

  return (
    <Tooltip title={config.helper} arrow>
      <Chip
        size="small"
        icon={<StatusIcon />}
        label={config.label}
        sx={s.statusChip(config.color)}
      />
    </Tooltip>
  )
}

function attendanceChip(session: SessionItem) {
  const isSubmitted = session.attendanceStatus === 'submitted'
  const helper = isSubmitted
    ? 'Giáo viên đã hoàn tất và gửi danh sách điểm danh.'
    : 'Tiết học vẫn đang chờ giáo viên hoàn tất điểm danh.'

  return (
    <Tooltip title={helper} arrow>
      <Chip
        size="small"
        icon={isSubmitted ? <FactCheckRounded /> : <PendingActionsRounded />}
        label={isSubmitted ? 'Đã điểm danh' : 'Chờ điểm danh'}
        sx={s.attendanceChip(isSubmitted)}
      />
    </Tooltip>
  )
}

function SessionMeta({ session }: { session: SessionItem }) {
  return (
    <Box sx={s.infoGrid}>
      <Box sx={s.infoItem}>
        <PersonRounded />
        <Box minWidth={0}>
          <Typography variant="caption" color="text.secondary">
            Giáo viên
          </Typography>
          <Typography variant="body2" fontWeight={850} noWrap>
            {session.teacherName || session.teacherId || 'Chưa phân công'}
          </Typography>
        </Box>
      </Box>
      <Box sx={s.infoItem}>
        <MeetingRoomRounded />
        <Box minWidth={0}>
          <Typography variant="caption" color="text.secondary">
            Phòng học
          </Typography>
          <Typography variant="body2" fontWeight={850} noWrap>
            {session.roomCode || 'Chưa xếp phòng'}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ ...s.infoItem, gridColumn: '1 / -1' }}>
        <MenuBookRounded />
        <Box minWidth={0}>
          <Typography variant="caption" color="text.secondary">
            Nội dung chính
          </Typography>
          <Typography variant="body2" fontWeight={850} noWrap>
            {session.topic || 'Chưa cập nhật chủ đề'}
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}

export function BranchSessionsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [referenceTime] = useState(() => Date.now())
  const [page, setPage] = useState(1)
  const [classId, setClassId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [formValues, setFormValues] = useState<SessionFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classesQuery = useQuery({
    queryKey: ['session-classes'],
    queryFn: getClassOptions,
  })

  const roomsQuery = useQuery({
    queryKey: ['classrooms', 'options'],
    queryFn: () => getClassroomOptions(),
  })

  const sessionsQuery = useQuery({
    queryKey: ['sessions', { page, classId, from, to }],
    queryFn: () =>
      getSessions({
        page,
        limit: 50,
        classId: classId || undefined,
        from: from || undefined,
        to: to || undefined,
      }),
  })

  const classes = classesQuery.data ?? []
  const rooms = roomsQuery.data ?? []
  const sessions = sessionsQuery.data?.data ?? EMPTY_SESSIONS
  const meta = sessionsQuery.data?.meta

  const summary = useMemo(
    () =>
      sessionsQuery.data?.summary ?? {
        total: meta?.totalItems ?? sessions.length,
        scheduled: sessions.filter((item) => item.status === 'scheduled').length,
        completed: sessions.filter((item) => item.status === 'completed').length,
        pendingAttendance: sessions.filter((item) => item.attendanceStatus === 'pending').length,
      },
    [meta?.totalItems, sessions, sessionsQuery.data?.summary]
  )

  const upcomingSession = useMemo(() => {
    return [...sessions]
      .filter(
        (session) =>
          session.status !== 'cancelled' &&
          session.status !== 'completed' &&
          getSessionTimestamp(session) >= referenceTime
      )
      .sort((a, b) => getSessionTimestamp(a) - getSessionTimestamp(b))[0]
  }, [referenceTime, sessions])

  const hasFilters = Boolean(classId || from || to)

  const createMutation = useMutation({
    mutationFn: () => {
      const classOption = classes.find((item) => item.id === formValues.classId)
      if (!classOption) throw new Error('Vui lòng chọn lớp học.')
      return createSession(formValues, classOption)
    },
    onSuccess: async () => {
      setIsCreateOpen(false)
      setFormValues(EMPTY_FORM)
      await queryClient.invalidateQueries({ queryKey: ['sessions'] })
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const openCreate = () => {
    const selectedClass = classes.find((item) => item.id === classId) ?? classes[0]
    setFormValues({
      ...EMPTY_FORM,
      classId: selectedClass?.id || '',
      roomId: selectedClass?.roomId || '',
    })
    setFormError(null)
    setIsCreateOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (
      !formValues.classId ||
      !formValues.roomId ||
      !formValues.sessionDate ||
      !formValues.startTime ||
      !formValues.endTime
    ) {
      setFormError('Vui lòng chọn lớp học, phòng học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    createMutation.mutate()
  }

  const goDetail = (session: SessionItem) => {
    navigate({ to: '/branch/sessions/$sessionId', params: { sessionId: session.id } })
  }

  const selectToday = () => {
    const today = toDateInput(new Date())
    setFrom(today)
    setTo(today)
    setPage(1)
  }

  const selectThisWeek = () => {
    const range = getWeekRange()
    setFrom(range.from)
    setTo(range.to)
    setPage(1)
  }

  const resetFilters = () => {
    setClassId('')
    setFrom('')
    setTo('')
    setPage(1)
  }

  return (
    <Stack sx={s.page}>
      <ManagementHero
        eyebrow="Điều phối đào tạo"
        title="Quản lý tiết học"
        helper="Theo dõi lịch giảng dạy, phòng học và tiến độ điểm danh trong một không gian trực quan. Mỗi tiết học đều có đầy đủ ngữ cảnh để chủ cơ sở xử lý nhanh."
        icon={<CalendarMonthRounded />}
        colors={['#5B4FE9', '#0EA5E9']}
        badges={[
          `${numberFormatter.format(summary.total)} tiết học`,
          `${numberFormatter.format(classes.length)} lớp đang hoạt động`,
          'Cập nhật theo lịch thực tế',
        ]}
        action={
          <Tooltip title="Tạo một tiết học mới và xếp phòng ngay" arrow>
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              sx={s.heroAction}
              onClick={openCreate}
            >
              Thêm tiết học
            </Button>
          </Tooltip>
        }
      />

      <Box sx={s.summaryGrid}>
        <ManagementMetricCard
          label="Tổng tiết học"
          value={numberFormatter.format(summary.total)}
          helper="Tổng số tiết phù hợp với lớp và khoảng thời gian đang chọn."
          icon={<CalendarMonthRounded />}
          color="#5B4FE9"
        />
        <ManagementMetricCard
          label="Đã lên lịch"
          value={numberFormatter.format(summary.scheduled)}
          helper="Số tiết trong kết quả lọc đã có lịch và đang chờ diễn ra."
          icon={<EventAvailableRounded />}
          color="#0EA5E9"
        />
        <ManagementMetricCard
          label="Đã hoàn thành"
          value={numberFormatter.format(summary.completed)}
          helper="Số tiết trong kết quả lọc đã kết thúc."
          icon={<CheckCircleRounded />}
          color="#10B981"
        />
        <ManagementMetricCard
          label="Chờ điểm danh"
          value={numberFormatter.format(summary.pendingAttendance)}
          helper="Số tiết trong kết quả lọc chưa gửi kết quả điểm danh."
          icon={<PendingActionsRounded />}
          color="#F59E0B"
        />
      </Box>

      {upcomingSession && (
        <Paper elevation={0} sx={s.upcomingPanel}>
          <Box sx={s.upcomingIcon}>
            <AccessTimeRounded />
          </Box>
          <Box minWidth={0} flex={1}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="overline" sx={s.upcomingEyebrow}>
                Tiết học sắp tới
              </Typography>
              <Chip size="small" label={upcomingSession.classCode || 'Lớp học'} sx={s.codeBadge} />
            </Stack>
            <Typography variant="h6" fontWeight={950} mt={0.25}>
              {upcomingSession.className}
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.25}>
              {formatWeekday(upcomingSession.sessionDate)},{' '}
              {formatDate(upcomingSession.sessionDate)}
              {' · '}
              {upcomingSession.startTime} - {upcomingSession.endTime}
              {' · '}
              {upcomingSession.roomCode || 'Chưa xếp phòng'}
            </Typography>
          </Box>
          <Tooltip title="Mở chi tiết tiết học sắp tới" arrow>
            <Button
              variant="outlined"
              endIcon={<ArrowForwardRounded />}
              onClick={() => goDetail(upcomingSession)}
              sx={s.upcomingAction}
            >
              Xem chi tiết
            </Button>
          </Tooltip>
        </Paper>
      )}

      <Paper elevation={0} sx={s.filterPanel}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', md: 'center' }}
          spacing={2}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box sx={s.sectionIcon}>
              <FilterAltRounded />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={950}>
                Lọc lịch giảng dạy
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Thu hẹp theo lớp hoặc khoảng ngày để tìm đúng tiết cần xử lý.
              </Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Tooltip title="Chỉ xem các tiết diễn ra hôm nay" arrow>
              <Button variant="soft" startIcon={<TodayRounded />} onClick={selectToday}>
                Hôm nay
              </Button>
            </Tooltip>
            <Tooltip title="Xem lịch từ thứ Hai đến Chủ nhật tuần này" arrow>
              <Button
                variant="soft"
                startIcon={<CalendarViewWeekRounded />}
                onClick={selectThisWeek}
              >
                Tuần này
              </Button>
            </Tooltip>
            {hasFilters && (
              <Tooltip title="Xóa toàn bộ điều kiện lọc" arrow>
                <Button color="inherit" startIcon={<RestartAltRounded />} onClick={resetFilters}>
                  Đặt lại
                </Button>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Box sx={s.filterGrid}>
          <FormControl size="small" fullWidth>
            <InputLabel>Lớp học</InputLabel>
            <Select
              value={classId}
              label="Lớp học"
              startAdornment={
                <InputAdornment position="start">
                  <SchoolRounded fontSize="small" />
                </InputAdornment>
              }
              onChange={(event) => {
                setClassId(event.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">Tất cả lớp học</MenuItem>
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
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthRounded fontSize="small" />
                </InputAdornment>
              ),
            }}
            helperText="Ngày bắt đầu khoảng lịch"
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
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CalendarMonthRounded fontSize="small" />
                </InputAdornment>
              ),
            }}
            helperText="Ngày kết thúc khoảng lịch"
          />
        </Box>
      </Paper>

      <Box sx={s.contentHeader}>
        <Box>
          <Typography variant="h6" fontWeight={950}>
            Lịch tiết học
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {hasFilters
              ? `Đang hiển thị ${numberFormatter.format(summary.total)} kết quả phù hợp bộ lọc.`
              : 'Chọn một tiết để xem nội dung, tài liệu và thông tin điểm danh.'}
          </Typography>
        </Box>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_, value: ViewMode | null) => value && setViewMode(value)}
          sx={s.viewToggle}
        >
          <ToggleButton value="card" aria-label="Xem dạng thẻ">
            <Tooltip title="Xem dạng thẻ trực quan" arrow>
              <GridViewRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="list" aria-label="Xem dạng danh sách">
            <Tooltip title="Xem dạng bảng cô đọng" arrow>
              <ListRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {sessionsQuery.isError && (
        <Alert severity="error">{getErrorMessage(sessionsQuery.error)}</Alert>
      )}

      {sessionsQuery.isLoading || classesQuery.isLoading ? (
        <Paper elevation={0} sx={s.loadingState}>
          <CircularProgress size={30} />
          <Typography variant="body2" color="text.secondary">
            Đang sắp xếp lịch tiết học...
          </Typography>
        </Paper>
      ) : sessions.length === 0 ? (
        <Box sx={s.emptyState}>
          <Box sx={s.emptyIcon}>
            <EventAvailableRounded />
          </Box>
          <Typography variant="h6" fontWeight={950} mt={2}>
            Chưa có tiết học phù hợp
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.75} maxWidth={460}>
            Thử thay đổi lớp hoặc khoảng ngày. Bạn cũng có thể tạo một tiết học mới để bắt đầu sắp
            lịch cho cơ sở.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} mt={2.5}>
            {hasFilters && (
              <Button variant="outlined" startIcon={<RestartAltRounded />} onClick={resetFilters}>
                Xóa bộ lọc
              </Button>
            )}
            <Button variant="contained" startIcon={<AddRounded />} onClick={openCreate}>
              Thêm tiết học
            </Button>
          </Stack>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {sessions.map((session, index) => {
            const config = STATUS_CONFIG[session.status]
            return (
              <Paper
                key={session.id}
                elevation={0}
                sx={s.sessionCard(config.color, index)}
                onClick={() => goDetail(session)}
              >
                <Box sx={s.cardAccent(config.color)} />
                <Stack
                  direction="row"
                  alignItems="flex-start"
                  justifyContent="space-between"
                  gap={1}
                >
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {statusChip(session)}
                    {attendanceChip(session)}
                  </Stack>
                  <Chip size="small" label={session.classCode || 'N/A'} sx={s.codeBadge} />
                </Stack>

                <Box sx={s.dateBlock}>
                  <Box sx={s.dateTile(config.color)}>
                    <Typography variant="caption" fontWeight={900}>
                      {new Intl.DateTimeFormat('vi-VN', { month: 'short' })
                        .format(parseSessionDate(session.sessionDate) ?? new Date())
                        .toUpperCase()}
                    </Typography>
                    <Typography variant="h5" fontWeight={950} lineHeight={1}>
                      {parseSessionDate(session.sessionDate)?.getDate() ?? '--'}
                    </Typography>
                  </Box>
                  <Box minWidth={0}>
                    <Typography variant="caption" color="text.secondary" fontWeight={750}>
                      {formatWeekday(session.sessionDate)}
                    </Typography>
                    <Typography variant="h6" fontWeight={950} noWrap>
                      {session.className}
                    </Typography>
                    <Stack direction="row" spacing={0.75} alignItems="center" mt={0.25}>
                      <AccessTimeRounded sx={{ fontSize: 17, color: config.color }} />
                      <Typography variant="body2" fontWeight={850}>
                        {session.startTime} - {session.endTime}
                      </Typography>
                    </Stack>
                  </Box>
                </Box>

                <SessionMeta session={session} />

                <Box sx={s.cardFooter}>
                  <Typography variant="caption" color="text.secondary">
                    Nhấn để xem tài liệu và chi tiết điểm danh
                  </Typography>
                  <Box className="session-arrow" sx={s.arrowButton}>
                    <ArrowForwardRounded />
                  </Box>
                </Box>
              </Paper>
            )
          })}
        </Box>
      ) : (
        <Paper elevation={0} sx={s.tablePaper}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Thời gian</TableCell>
                  <TableCell>Lớp học</TableCell>
                  <TableCell>Giáo viên</TableCell>
                  <TableCell>Phòng</TableCell>
                  <TableCell>Chủ đề</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => {
                  const config = STATUS_CONFIG[session.status]
                  return (
                    <TableRow
                      key={session.id}
                      hover
                      sx={s.clickableRow}
                      onClick={() => goDetail(session)}
                    >
                      <TableCell>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box sx={s.tableDateIcon(config.color)}>
                            <CalendarMonthRounded />
                          </Box>
                          <Box>
                            <Typography fontWeight={900}>
                              {formatDate(session.sessionDate)}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {session.startTime} - {session.endTime}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={850}>
                          {session.className}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {session.classCode || 'Chưa có mã lớp'}
                        </Typography>
                      </TableCell>
                      <TableCell>{session.teacherName || session.teacherId || '-'}</TableCell>
                      <TableCell>{session.roomCode || '-'}</TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Typography variant="body2" noWrap>
                          {session.topic || 'Chưa cập nhật'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack spacing={0.75} alignItems="flex-start">
                          {statusChip(session)}
                          {attendanceChip(session)}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {meta && meta.totalPages > 1 && (
        <Paper elevation={0} sx={s.pagination}>
          <Box>
            <Typography variant="body2" fontWeight={850}>
              Trang {meta.currentPage} / {meta.totalPages}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Tổng cộng {numberFormatter.format(meta.totalItems)} tiết học
            </Typography>
          </Box>
          <Pagination
            page={meta.currentPage}
            count={meta.totalPages}
            color="primary"
            onChange={(_, value) => setPage(value)}
          />
        </Paper>
      )}

      <SessionFormDialog
        open={isCreateOpen}
        mode="create"
        values={formValues}
        classes={classes}
        rooms={rooms}
        error={formError}
        isSaving={createMutation.isPending}
        onClose={() => setIsCreateOpen(false)}
        onChange={(field, value) =>
          setFormValues((current) => {
            if (field === 'classId') {
              const nextClass = classes.find((item) => item.id === value)
              return {
                ...current,
                classId: String(value),
                roomId: nextClass?.roomId || current.roomId,
              }
            }
            return { ...current, [field]: value }
          })
        }
        onSubmit={handleSubmit}
      />
    </Stack>
  )
}
