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
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import HighlightOffOutlined from '@mui/icons-material/HighlightOffOutlined'
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined'
import InfoOutlined from '@mui/icons-material/InfoOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import PendingActionsOutlined from '@mui/icons-material/PendingActionsOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { getParentOverview } from '@/features/parent-dashboard/parent-dashboard.api'
import { getParentClasses } from '@/features/parent-classes/parent-classes.utils'
import { getParentAttendance } from './parent-attendance.api'
import { parentAttendanceStyles as s } from './parent-attendance.styles'
import type { AttendanceStatus, ParentAttendanceRecord } from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: typeof CheckCircleOutlineOutlined }> = {
  present: { label: 'Có mặt', color: '#10B981', icon: CheckCircleOutlineOutlined },
  absent: { label: 'Vắng', color: '#EF4444', icon: HighlightOffOutlined },
  late: { label: 'Đi muộn', color: '#F59E0B', icon: PendingActionsOutlined },
  excused: { label: 'Có phép', color: '#4F8EF7', icon: InfoOutlined },
}

function formatNumber(value: number) {
  return numberFormatter.format(value || 0)
}

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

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

function formatMarkedAt(value?: string) {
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

function getStatusConfig(status: AttendanceStatus) {
  return STATUS_CONFIG[status] ?? { label: status || 'Đã điểm danh', color: '#64748B', icon: FactCheckOutlined }
}

function getAttendanceFocus(summary?: { total: number; absent: number; late: number; attendanceRate: number }) {
  if (!summary || summary.total === 0) return 'Chọn khoảng thời gian để xem nhịp chuyên cần của các con.'
  if (summary.absent > 0) return 'Có buổi vắng trong khoảng thời gian này. Phụ huynh có thể rà từng buổi để nắm tình hình.'
  if (summary.late > 0) return 'Có một vài buổi đi muộn. Theo dõi giờ học giúp con giữ nhịp tốt hơn.'
  if (summary.attendanceRate >= 95) return 'Chuyên cần đang rất ổn, lịch học được duy trì đều đặn.'
  return 'Dữ liệu điểm danh đã sẵn sàng để phụ huynh theo dõi theo con, lớp và trạng thái.'
}

function AttendanceRecordItem({ record }: { record: ParentAttendanceRecord }) {
  const config = getStatusConfig(record.status)
  const Icon = config.icon

  return (
    <Box sx={s.recordItem(config.color)}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
        <Box sx={s.timeBox(config.color)}>
          <Typography variant="caption" fontWeight={950}>
            {record.startTime || '--:--'}
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={850}>
            {record.endTime || '--:--'}
          </Typography>
        </Box>

        <Box minWidth={0} flex={1}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="subtitle2" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
              {record.studentName}
            </Typography>
            <Chip size="small" icon={<Icon />} label={config.label} sx={{ bgcolor: `${config.color}1F`, color: config.color, fontWeight: 850 }} />
          </Stack>
          <Typography variant="body2" color="text.secondary" noWrap>
            {record.className} · {record.subjectName} · {record.teacherName}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {record.topic}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDate(record.sessionDate)} · cập nhật {formatMarkedAt(record.markedAt)}
            {record.editedCount > 0 ? ` · đã sửa ${formatNumber(record.editedCount)} lần` : ''}
          </Typography>
        </Box>
      </Stack>
    </Box>
  )
}

export function ParentAttendancePage() {
  const [studentId, setStudentId] = useState('')
  const [classId, setClassId] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState(getDefaultFrom)
  const [to, setTo] = useState(() => toDateInputValue(new Date()))

  const overviewQuery = useQuery({
    queryKey: ['parents', 'my-overview'],
    queryFn: getParentOverview,
  })

  const attendanceQuery = useQuery({
    queryKey: ['parents', 'my-attendance', { studentId, classId, status, from, to }],
    queryFn: () => getParentAttendance({ studentId, classId, status, from, to }),
  })

  const children = useMemo(() => overviewQuery.data?.children ?? [], [overviewQuery.data?.children])
  const classes = useMemo(() => getParentClasses(children), [children])
  const records = useMemo(() => attendanceQuery.data?.records ?? [], [attendanceQuery.data?.records])
  const summary = attendanceQuery.data?.summary
  const byStudent = useMemo(
    () =>
      children.map((child) => {
        const childRecords = records.filter((record) => record.studentId === child.id)
        const attended = childRecords.filter((record) => record.status !== 'absent').length
        const rate = childRecords.length ? Math.round((attended / childRecords.length) * 1000) / 10 : 0
        return { child, total: childRecords.length, attended, rate }
      }),
    [children, records],
  )

  const metrics = [
    { label: 'Buổi đã điểm danh', value: summary?.total ?? 0, icon: FactCheckOutlined, color: '#4F8EF7' },
    { label: 'Có mặt', value: summary?.present ?? 0, icon: CheckCircleOutlineOutlined, color: '#10B981' },
    { label: 'Vắng / muộn', value: (summary?.absent ?? 0) + (summary?.late ?? 0), icon: HighlightOffOutlined, color: '#EF4444' },
    { label: 'Tỉ lệ chuyên cần', value: formatPercent(summary?.attendanceRate ?? 0), icon: TrendingUpOutlined, color: '#7C3AED' },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <HowToRegOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.72)' }}>
                Điểm danh
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Theo dõi chuyên cần của các con
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                {getAttendanceFocus(summary)}
              </Typography>
            </Box>
          </Stack>
          <Chip icon={<EventAvailableOutlined />} label={`${formatNumber(records.length)} bản ghi`} sx={s.heroChip} />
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
                    {typeof metric.value === 'number' ? formatNumber(metric.value) : metric.value}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Box sx={s.toolbar}>
        <FormControl size="small">
          <InputLabel>Học sinh</InputLabel>
          <Select value={studentId} label="Học sinh" onChange={(event) => setStudentId(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {children.map((child) => (
              <MenuItem key={child.id} value={child.id}>
                {child.fullName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel>Lớp học</InputLabel>
          <Select value={classId} label="Lớp học" onChange={(event) => setClassId(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {classes.map((classItem) => (
              <MenuItem key={classItem.id} value={classItem.id}>
                {classItem.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size="small">
          <InputLabel>Trạng thái</InputLabel>
          <Select value={status} label="Trạng thái" onChange={(event) => setStatus(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            <MenuItem value="present">Có mặt</MenuItem>
            <MenuItem value="absent">Vắng</MenuItem>
            <MenuItem value="late">Đi muộn</MenuItem>
            <MenuItem value="excused">Có phép</MenuItem>
          </Select>
        </FormControl>

        <TextField size="small" type="date" label="Từ ngày" value={from} onChange={(event) => setFrom(event.target.value)} InputLabelProps={{ shrink: true }} />
        <TextField size="small" type="date" label="Đến ngày" value={to} onChange={(event) => setTo(event.target.value)} InputLabelProps={{ shrink: true }} />
      </Box>

      {(overviewQuery.isError || attendanceQuery.isError) && (
        <Alert severity="error">Chưa tải được dữ liệu điểm danh. Vui lòng thử lại sau.</Alert>
      )}

      {attendanceQuery.isLoading || overviewQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : (
        <Box sx={s.mainGrid}>
          <Paper elevation={0} sx={s.panel}>
            <Box sx={s.panelTitle}>
              <Box sx={s.titleWithIcon}>
                <ScheduleOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950}>
                  Lịch sử điểm danh
                </Typography>
              </Box>
              <Chip size="small" label={`${formatNumber(records.length)} bản ghi`} />
            </Box>

            {records.length ? (
              <Stack spacing={1.5}>
                {records.map((record) => (
                  <AttendanceRecordItem key={record.id} record={record} />
                ))}
              </Stack>
            ) : (
              <Box sx={s.emptyState}>
                <HowToRegOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={950} mt={1}>
                  Chưa có dữ liệu điểm danh
                </Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  Thử đổi bộ lọc hoặc mở rộng khoảng thời gian xem điểm danh.
                </Typography>
              </Box>
            )}
          </Paper>

          <Stack spacing={2}>
            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <Box sx={s.titleWithIcon}>
                  <TrendingUpOutlined color="success" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    Tỉ lệ chuyên cần
                  </Typography>
                </Box>
              </Box>

              <Stack spacing={2}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" gap={1}>
                    <Typography variant="body2" color="text.secondary" fontWeight={850}>
                      Tổng quan
                    </Typography>
                    <Typography variant="body2" fontWeight={950}>
                      {formatPercent(summary?.attendanceRate ?? 0)}
                    </Typography>
                  </Stack>
                  <Box sx={s.progressTrack} mt={1}>
                    <Box sx={s.progressFill(summary?.attendanceRate ?? 0, '#10B981')} />
                  </Box>
                </Box>

                {byStudent.map(({ child, total, attended, rate }) => (
                  <Box key={child.id} sx={s.statListItem(rate >= 80 ? '#10B981' : '#F59E0B')}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box sx={s.iconBox(rate >= 80 ? '#10B981' : '#F59E0B')}>
                        <ChildCareOutlined />
                      </Box>
                      <Box minWidth={0} flex={1}>
                        <Typography variant="subtitle2" fontWeight={950} noWrap>
                          {child.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatNumber(attended)}/{formatNumber(total)} buổi đạt chuyên cần
                        </Typography>
                        <Box sx={s.progressTrack} mt={1}>
                          <Box sx={s.progressFill(rate, rate >= 80 ? '#10B981' : '#F59E0B')} />
                        </Box>
                      </Box>
                      <Typography variant="body2" fontWeight={950}>
                        {formatPercent(rate)}
                      </Typography>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Paper>

            <Paper elevation={0} sx={s.panel}>
              <Box sx={s.panelTitle}>
                <Box sx={s.titleWithIcon}>
                  <AutoStoriesOutlined color="secondary" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    Phân loại trạng thái
                  </Typography>
                </Box>
              </Box>

              <Stack spacing={1.5}>
                {[
                  { key: 'present', value: summary?.present ?? 0 },
                  { key: 'late', value: summary?.late ?? 0 },
                  { key: 'excused', value: summary?.excused ?? 0 },
                  { key: 'absent', value: summary?.absent ?? 0 },
                ].map((item) => {
                  const config = getStatusConfig(item.key)
                  const Icon = config.icon
                  return (
                    <Box key={item.key} sx={s.statListItem(config.color)}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box sx={s.iconBox(config.color)}>
                          <Icon />
                        </Box>
                        <Box flex={1}>
                          <Typography variant="body2" color="text.secondary" fontWeight={850}>
                            {config.label}
                          </Typography>
                          <Typography variant="h6" fontWeight={950}>
                            {formatNumber(item.value)}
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
                  <MenuBookOutlined color="info" />
                  <Typography variant="subtitle1" fontWeight={950}>
                    Lớp có điểm danh
                  </Typography>
                </Box>
              </Box>

              <Stack spacing={1.5}>
                {classes.slice(0, 5).map((classItem) => {
                  const count = records.filter((record) => record.classId === classItem.id).length
                  return (
                    <Box key={classItem.id} sx={s.statListItem('#4F8EF7')}>
                      <Typography variant="subtitle2" fontWeight={950} noWrap>
                        {classItem.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {classItem.subjectName} · {formatNumber(count)} bản ghi trong bộ lọc
                      </Typography>
                    </Box>
                  )
                })}
              </Stack>
            </Paper>
          </Stack>
        </Box>
      )}
    </Stack>
  )
}
