import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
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
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import MapOutlined from '@mui/icons-material/MapOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TodayOutlined from '@mui/icons-material/TodayOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { PickerDay } from '@mui/x-date-pickers/PickerDay'
import type { PickerDayProps } from '@mui/x-date-pickers/PickerDay'
import type { Dayjs } from 'dayjs'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { DocumentAttachment } from '@/components/documents'
import dayjs from '@/lib/dayjs'
import { useAuthStore } from '@/stores/authStore'
import { getStudentSchedule } from './student-schedule.api'
import { studentScheduleStyles as s } from './student-schedule.styles'
import type { StudentScheduleSession, StudentScheduleSummary } from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const API_ORIGIN = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace(
  '/api/v1',
  ''
)
const EMPTY_SESSIONS: StudentScheduleSession[] = []

const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Sắp học',
  ongoing: 'Đang học',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function getDateKey(value: string | Dayjs) {
  return dayjs(value).format('YYYY-MM-DD')
}

function formatDateLabel(value: Dayjs) {
  return value.format('dddd, DD/MM/YYYY')
}

function formatMonthLabel(value: Dayjs) {
  return value.format('[Tháng] MM/YYYY')
}

function getStatusLabel(status: string) {
  return STATUS_LABEL[status] ?? status
}

function getStatusColor(status: string) {
  if (status === 'completed') return '#10B981'
  if (status === 'cancelled') return '#EF4444'
  if (status === 'ongoing') return '#4F8EF7'
  return '#7C3AED'
}

function resolveMaterialUrl(url: string) {
  if (!url) return '#'
  if (/^https?:\/\//i.test(url)) return url
  return `${API_ORIGIN}${url}`
}

function sessionsOfDay(sessions: StudentScheduleSession[], date: Dayjs) {
  const selectedKey = getDateKey(date)
  return sessions.filter((session) => getDateKey(session.sessionDate) === selectedKey)
}

function buildSummary(sessions: StudentScheduleSession[], today: Dayjs): StudentScheduleSummary {
  const nowKey = getDateKey(today)
  const upcoming = sessions.filter((session) => getDateKey(session.sessionDate) >= nowKey)
  const classIds = new Set(sessions.map((session) => session.classId || session.className))

  return {
    totalInMonth: sessions.length,
    todayTotal: sessionsOfDay(sessions, today).length,
    upcomingTotal: upcoming.length,
    completedTotal: sessions.filter((session) => session.status === 'completed').length,
    uniqueClassTotal: classIds.size,
    nextSession: upcoming[0] ?? null,
  }
}

function ScheduleDay(
  props: PickerDayProps & {
    scheduleDateSet: Set<string>
  }
) {
  const { day, scheduleDateSet, sx, ...other } = props
  const hasSchedule = scheduleDateSet.has(getDateKey(day as Dayjs))

  return (
    <PickerDay
      {...other}
      day={day}
      sx={[s.dayCell(hasSchedule), ...(Array.isArray(sx) ? sx : [sx])]}
    />
  )
}

function SessionList({ date, sessions }: { date: Dayjs; sessions: StudentScheduleSession[] }) {
  if (!sessions.length) {
    return (
      <Box sx={s.emptyState}>
        <Stack alignItems="center" spacing={1.25}>
          <CheckCircleOutlineOutlined color="success" />
          <Typography variant="subtitle2" fontWeight={900}>
            Không có lịch học {formatDateLabel(date)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Bạn có thể dành thời gian ôn bài hoặc chuẩn bị cho buổi học tiếp theo.
          </Typography>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack sx={s.sessionList}>
      {sessions.map((session) => {
        const color = getStatusColor(session.status)

        return (
          <Box
            key={`${session.id}-${session.classId}-${session.startTime}`}
            sx={s.sessionCard(color)}
          >
            <Box sx={s.timeBox(color)}>
              <Typography variant="caption" fontWeight={950}>
                {session.startTime || '--:--'}
              </Typography>
              <Typography variant="caption" color="text.secondary" fontWeight={850}>
                {session.endTime || '--:--'}
              </Typography>
            </Box>

            <Box minWidth={0}>
              <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} justifyContent="space-between">
                <Typography variant="subtitle1" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                  {session.className}
                </Typography>
                <Chip
                  size="small"
                  label={getStatusLabel(session.status)}
                  sx={s.statusChip(color)}
                />
              </Stack>

              <Stack spacing={0.75} mt={1}>
                <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                  <AutoStoriesOutlined color="primary" fontSize="small" />
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {session.subjectName} · {session.topic}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                  <SchoolOutlined color="success" fontSize="small" />
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {session.teacherName}
                  </Typography>
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center" minWidth={0}>
                  <LocationOnOutlined color="warning" fontSize="small" />
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {session.location}
                  </Typography>
                </Stack>
              </Stack>

              {session.materials.length > 0 && (
                <Stack direction="row" spacing={1} mt={1.5} flexWrap="wrap" useFlexGap>
                  {session.materials.map((material) => (
                    <DocumentAttachment
                      key={`${session.id}-${material.url}`}
                      document={{ ...material, url: resolveMaterialUrl(material.url) }}
                      variant="outlined"
                    />
                  ))}
                </Stack>
              )}
            </Box>
          </Box>
        )
      })}
    </Stack>
  )
}

interface StudentSchedulePageProps {
  studentId?: string
  studentName?: string
  hideWelcome?: boolean
}

export function StudentSchedulePage({
  studentId,
  studentName,
  hideWelcome = false,
}: StudentSchedulePageProps = {}) {
  const user = useAuthStore((state) => state.user)
  const effectiveStudentId = studentId ?? user?.id
  const effectiveStudentName = studentName ?? user?.fullName
  const [viewMode, setViewMode] = useState<'day' | 'month'>('day')
  const [selectedDate, setSelectedDate] = useState(() => dayjs())
  const [visibleMonth, setVisibleMonth] = useState(() => dayjs().startOf('month'))

  const monthFrom = visibleMonth.startOf('month').format('YYYY-MM-DD')
  const monthTo = visibleMonth.endOf('month').format('YYYY-MM-DD')

  const scheduleQuery = useQuery({
    queryKey: ['students', effectiveStudentId, 'schedule', monthFrom, monthTo],
    queryFn: () => {
      if (!effectiveStudentId) throw new Error('Thiếu thông tin học sinh.')
      return getStudentSchedule({ studentId: effectiveStudentId, from: monthFrom, to: monthTo })
    },
    enabled: Boolean(effectiveStudentId),
  })

  const sessions = scheduleQuery.data ?? EMPTY_SESSIONS
  const selectedSessions = useMemo(
    () => sessionsOfDay(sessions, selectedDate),
    [selectedDate, sessions]
  )
  const scheduleDateSet = useMemo(
    () => new Set(sessions.map((session) => getDateKey(session.sessionDate))),
    [sessions]
  )
  const weekDays = useMemo(() => {
    const start = selectedDate.startOf('week')
    return Array.from({ length: 7 }, (_, index) => start.add(index, 'day'))
  }, [selectedDate])
  const summary = useMemo(() => buildSummary(sessions, dayjs()), [sessions])

  const metrics = [
    {
      label: 'Buổi học trong tháng',
      value: formatNumber(summary.totalInMonth),
      helper: formatMonthLabel(visibleMonth),
      icon: CalendarMonthOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Lịch học hôm nay',
      value: formatNumber(summary.todayTotal),
      helper: dayjs().format('DD/MM/YYYY'),
      icon: TodayOutlined,
      color: '#10B981',
    },
    {
      label: 'Buổi sắp tới',
      value: formatNumber(summary.upcomingTotal),
      helper: `${formatNumber(summary.uniqueClassTotal)} lớp có lịch`,
      icon: EventAvailableOutlined,
      color: '#7C3AED',
    },
    {
      label: 'Đã hoàn tất',
      value: formatNumber(summary.completedTotal),
      helper: 'Tính trong tháng đang xem',
      icon: TrendingUpOutlined,
      color: '#F59E0B',
    },
  ]

  return (
    <Stack sx={s.page}>
      {!hideWelcome && <WelcomeBanner user={user} />}

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <CalendarMonthOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              {formatMonthLabel(visibleMonth)}
            </Typography>
          </Box>

          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Lịch học của {effectiveStudentName ?? 'học sinh'}
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            Theo dõi nhanh các buổi học trong ngày, xem tổng quan lịch tháng và kiểm tra lớp học,
            giờ học, địa điểm cho từng ngày.
          </Typography>

          <Box sx={s.heroPills}>
            <Chip
              icon={<ClassOutlined />}
              label={`${formatNumber(summary.uniqueClassTotal)} lớp có lịch`}
              sx={s.heroPill}
            />
            <Chip
              icon={<AccessTimeOutlined />}
              label={
                summary.nextSession
                  ? `${summary.nextSession.startTime} buổi gần nhất`
                  : 'Chưa có buổi gần nhất'
              }
              sx={s.heroPill}
            />
            <Chip
              icon={<MapOutlined />}
              label={summary.nextSession?.location ?? 'Địa điểm đang cập nhật'}
              sx={s.heroPill}
            />
          </Box>
        </Box>

        <Stack sx={s.heroPanel} spacing={2.25}>
          <Box sx={s.heroBadge}>
            <EventAvailableOutlined />
          </Box>
          <Box>
            <Typography
              variant="overline"
              sx={{ color: 'rgba(255,255,255,0.72)', fontWeight: 900 }}
            >
              Ngày đang xem
            </Typography>
            <Typography variant="h4" fontWeight={950} lineHeight={1.1}>
              {formatNumber(selectedSessions.length)} buổi học
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)', lineHeight: 1.65 }}>
            {selectedSessions.length
              ? `${formatDateLabel(selectedDate)} có lịch học cần theo dõi.`
              : `Không có lịch học ${formatDateLabel(selectedDate)}.`}
          </Typography>
        </Stack>
      </Paper>

      {!effectiveStudentId && (
        <Alert severity="warning">
          Không xác định được mã học sinh đăng nhập, chưa thể tải lịch học.
        </Alert>
      )}

      {scheduleQuery.isError && (
        <Alert severity="error">
          Chưa tải được lịch học. Vui lòng kiểm tra quyền truy cập hoặc thử lại sau.
        </Alert>
      )}

      <Box sx={s.metricGrid}>
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <Paper key={metric.label} elevation={0} sx={s.metricCard(metric.color)}>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box sx={s.metricIcon(metric.color)}>
                  <Icon />
                </Box>
                <Typography variant="body2" color="text.secondary" fontWeight={850}>
                  {metric.label}
                </Typography>
              </Stack>
              <Typography variant="h5" fontWeight={950} sx={{ mt: 1.25, lineHeight: 1.1 }}>
                {metric.value}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {metric.helper}
              </Typography>
            </Paper>
          )
        })}
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Box sx={s.panelTitle}>
          <Box sx={s.titleWithIcon}>
            <MenuBookOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={950}>
              Lịch chi tiết
            </Typography>
          </Box>
          <Tabs
            value={viewMode}
            onChange={(_, value: 'day' | 'month') => setViewMode(value)}
            sx={s.viewTabs}
          >
            <Tab value="day" icon={<TodayOutlined />} iconPosition="start" label="Lịch ngày" />
            <Tab
              value="month"
              icon={<CalendarMonthOutlined />}
              iconPosition="start"
              label="Lịch tháng"
            />
          </Tabs>
        </Box>

        {scheduleQuery.isLoading ? (
          <Stack alignItems="center" py={8}>
            <CircularProgress />
          </Stack>
        ) : viewMode === 'day' ? (
          <Box sx={s.detailGrid}>
            <Stack spacing={2}>
              <Box sx={s.dateStrip}>
                {weekDays.map((date) => {
                  const dateKey = getDateKey(date)
                  const hasSchedule = scheduleDateSet.has(dateKey)
                  const active = date.isSame(selectedDate, 'day')

                  return (
                    <Button
                      key={dateKey}
                      onClick={() => {
                        setSelectedDate(date)
                        setVisibleMonth(date.startOf('month'))
                      }}
                      sx={s.dateButton(active, hasSchedule)}
                    >
                      <Typography variant="caption" fontWeight={850}>
                        {date.format('dd')}
                      </Typography>
                      <Typography variant="h6" fontWeight={950} lineHeight={1}>
                        {date.format('DD')}
                      </Typography>
                    </Button>
                  )
                })}
              </Box>

              <Paper elevation={0} sx={s.panel}>
                <Box sx={s.panelTitle}>
                  <Box sx={s.titleWithIcon}>
                    <TodayOutlined color="success" />
                    <Typography variant="subtitle1" fontWeight={950}>
                      {formatDateLabel(selectedDate)}
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={`${formatNumber(selectedSessions.length)} buổi`}
                    sx={s.statusChip(selectedSessions.length ? '#10B981' : '#64748B')}
                  />
                </Box>
                <SessionList date={selectedDate} sessions={selectedSessions} />
              </Paper>
            </Stack>

            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <Box sx={s.titleWithIcon}>
                  <CalendarMonthOutlined color="secondary" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    Lịch tháng thu gọn
                  </Typography>
                </Box>
              </Box>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
                <Box sx={s.calendarShell}>
                  <DateCalendar
                    value={selectedDate}
                    onChange={(value) => {
                      if (!value) return
                      setSelectedDate(value)
                      setVisibleMonth(value.startOf('month'))
                    }}
                    onMonthChange={(month) => setVisibleMonth(month.startOf('month'))}
                    slots={{ day: ScheduleDay }}
                    slotProps={{
                      day: {
                        scheduleDateSet,
                      } as Partial<PickerDayProps> & { scheduleDateSet: Set<string> },
                    }}
                  />
                </Box>
              </LocalizationProvider>
            </Paper>
          </Box>
        ) : (
          <Box sx={s.detailGrid}>
            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <Box sx={s.titleWithIcon}>
                  <CalendarMonthOutlined color="secondary" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    {formatMonthLabel(visibleMonth)}
                  </Typography>
                </Box>
              </Box>
              <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
                <Box sx={s.calendarShell}>
                  <DateCalendar
                    value={selectedDate}
                    onChange={(value) => {
                      if (!value) return
                      setSelectedDate(value)
                    }}
                    onMonthChange={(month) => {
                      setVisibleMonth(month.startOf('month'))
                      setSelectedDate(month.startOf('month'))
                    }}
                    slots={{ day: ScheduleDay }}
                    slotProps={{
                      day: {
                        scheduleDateSet,
                      } as Partial<PickerDayProps> & { scheduleDateSet: Set<string> },
                    }}
                  />
                </Box>
              </LocalizationProvider>
            </Paper>

            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <Box sx={s.titleWithIcon}>
                  <EventAvailableOutlined color="primary" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    {formatDateLabel(selectedDate)}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={`${formatNumber(selectedSessions.length)} buổi`}
                  sx={s.statusChip(selectedSessions.length ? '#4F8EF7' : '#64748B')}
                />
              </Box>
              <SessionList date={selectedDate} sessions={selectedSessions} />
            </Paper>
          </Box>
        )}
      </Paper>
    </Stack>
  )
}
