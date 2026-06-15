import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import HighlightOffOutlined from '@mui/icons-material/HighlightOffOutlined'
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { parentAttendanceStyles as s } from '@/features/parent-attendance/parent-attendance.styles'
import type { ParentAttendanceRecord } from '@/features/parent-attendance/types'
import { useAuthStore } from '@/stores/authStore'
import { getStudentAttendance } from './student-attendance.api'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10)
}

function getDefaultFrom() {
  const date = new Date()
  date.setDate(date.getDate() - 30)
  return toDateInputValue(date)
}

function formatDate(value?: string) {
  if (!value) return 'Chưa cập nhật'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật'
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function statusConfig(status: string) {
  return status === 'absent'
    ? { label: 'Vắng', color: '#EF4444', icon: HighlightOffOutlined }
    : { label: 'Có mặt', color: '#10B981', icon: CheckCircleOutlineOutlined }
}

function AttendanceItem({ attendance }: { attendance: ParentAttendanceRecord }) {
  const config = statusConfig(attendance.status)
  const Icon = config.icon

  return (
    <Box sx={s.recordItem(config.color)}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
        <Box sx={s.timeBox(config.color)}>
          <Typography variant="caption" fontWeight={950}>
            {attendance.startTime || '--:--'}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={850}>
            {attendance.endTime || '--:--'}
          </Typography>
        </Box>

        <Box minWidth={0} flex={1}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle2" fontWeight={950}>
              {attendance.className}
            </Typography>
            <Chip
              size="small"
              icon={<Icon />}
              label={config.label}
              sx={{ bgcolor: `${config.color}1F`, color: config.color, fontWeight: 850 }}
            />
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {attendance.subjectName} · {attendance.teacherName}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {attendance.topic}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDate(attendance.sessionDate)}
            {attendance.editedCount > 0
              ? ` · đã chỉnh ${numberFormatter.format(attendance.editedCount)} lần`
              : ''}
          </Typography>
        </Box>
      </Stack>
    </Box>
  )
}

export function StudentAttendancePage() {
  const user = useAuthStore((state) => state.user)
  const [classId, setClassId] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState(getDefaultFrom)
  const [to, setTo] = useState(() => toDateInputValue(new Date()))

  const attendanceQuery = useQuery({
    queryKey: ['students', user?.id, 'attendance-history', { classId, status, from, to }],
    queryFn: () => {
      if (!user?.id) throw new Error('Thiếu thông tin học sinh.')
      return getStudentAttendance(user.id, { classId, status, from, to })
    },
    enabled: Boolean(user?.id),
  })

  const records = useMemo(
    () => attendanceQuery.data?.records ?? [],
    [attendanceQuery.data?.records]
  )
  const classes = useMemo(
    () =>
      Array.from(
        new Map(
          records
            .filter((item) => item.classId)
            .map((item) => [item.classId, { id: item.classId, name: item.className }])
        ).values()
      ),
    [records]
  )
  const summary = attendanceQuery.data?.summary

  const metrics = [
    {
      label: 'Buổi đã điểm danh',
      value: summary?.total ?? 0,
      icon: FactCheckOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Có mặt',
      value: summary?.present ?? 0,
      icon: CheckCircleOutlineOutlined,
      color: '#10B981',
    },
    { label: 'Vắng', value: summary?.absent ?? 0, icon: HighlightOffOutlined, color: '#EF4444' },
    {
      label: 'Tỉ lệ chuyên cần',
      value: `${percentFormatter.format(summary?.attendanceRate ?? 0)}%`,
      icon: TrendingUpOutlined,
      color: '#7C3AED',
    },
  ]

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <HowToRegOutlined />
            </Box>
            <Box>
              <Typography
                variant="overline"
                fontWeight={900}
                sx={{ color: 'rgba(255,255,255,0.72)' }}
              >
                Điểm danh
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Lịch sử chuyên cần của {user?.fullName ?? 'học sinh'}
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Xem lại từng buổi đã điểm danh, lớp học, giáo viên và trạng thái có mặt hoặc vắng.
              </Typography>
            </Box>
          </Stack>
          <Chip
            icon={<EventAvailableOutlined />}
            label={`${numberFormatter.format(records.length)} bản ghi`}
            sx={s.heroChip}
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
                  <Typography variant="h5" fontWeight={950}>
                    {typeof metric.value === 'number'
                      ? numberFormatter.format(metric.value)
                      : metric.value}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box
        sx={{ ...s.toolbar, gridTemplateColumns: { xs: '1fr', lg: 'repeat(4, minmax(0, 1fr))' } }}
      >
        <FormControl size="small">
          <InputLabel>Lớp học</InputLabel>
          <Select
            value={classId}
            label="Lớp học"
            onChange={(event) => setClassId(event.target.value)}
          >
            <MenuItem value="">Tất cả</MenuItem>
            {classes.map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small">
          <InputLabel>Trạng thái</InputLabel>
          <Select
            value={status}
            label="Trạng thái"
            onChange={(event) => setStatus(event.target.value)}
          >
            <MenuItem value="">Tất cả</MenuItem>
            <MenuItem value="present">Có mặt</MenuItem>
            <MenuItem value="absent">Vắng</MenuItem>
          </Select>
        </FormControl>
        <TextField
          size="small"
          type="date"
          label="Từ ngày"
          value={from}
          onChange={(event) => setFrom(event.target.value)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          size="small"
          type="date"
          label="Đến ngày"
          value={to}
          onChange={(event) => setTo(event.target.value)}
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      {!user?.id && <Alert severity="warning">Không xác định được học sinh đang đăng nhập.</Alert>}
      {attendanceQuery.isError && (
        <Alert severity="error">Chưa tải được lịch sử điểm danh. Vui lòng thử lại sau.</Alert>
      )}

      <Paper elevation={0} sx={s.panel}>
        <Box sx={s.panelTitle}>
          <Stack direction="row" spacing={1} alignItems="center">
            <ScheduleOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={950}>
              Các buổi đã điểm danh
            </Typography>
          </Stack>
          <Chip size="small" label={`${numberFormatter.format(records.length)} bản ghi`} />
        </Box>

        {attendanceQuery.isLoading ? (
          <Stack alignItems="center" py={8}>
            <CircularProgress />
          </Stack>
        ) : records.length ? (
          <Stack spacing={1.5}>
            {records.map((attendance) => (
              <AttendanceItem key={attendance.id} attendance={attendance} />
            ))}
          </Stack>
        ) : (
          <Box sx={s.emptyState}>
            <HowToRegOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={950} mt={1}>
              Chưa có dữ liệu điểm danh
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>
              Hãy thử mở rộng khoảng thời gian hoặc đổi bộ lọc.
            </Typography>
          </Box>
        )}
      </Paper>
    </Stack>
  )
}
