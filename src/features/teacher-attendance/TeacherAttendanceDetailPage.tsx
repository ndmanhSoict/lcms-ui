import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined'
import EventNoteOutlined from '@mui/icons-material/EventNoteOutlined'
import GroupOutlined from '@mui/icons-material/GroupOutlined'
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import PersonOffOutlined from '@mui/icons-material/PersonOffOutlined'
import SaveOutlined from '@mui/icons-material/SaveOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import WarningAmberOutlined from '@mui/icons-material/WarningAmberOutlined'
import { AxiosError } from 'axios'
import {
  getTeacherClassStudents,
  getTeacherSessionById,
} from '@/features/teacher-teaching/teacher-teaching.api'
import { teacherTeachingStyles as s } from '@/features/teacher-teaching/teacher-teaching.styles'
import {
  getTeacherSessionAttendance,
  markTeacherSessionAttendance,
  updateTeacherAttendanceRecords,
} from './teacher-attendance.api'
import { teacherAttendanceStyles as a } from './teacher-attendance.styles'
import { useAuthStore } from '@/stores/authStore'
import type { ClassStudent } from '@/features/branch-classes/types'
import type { AttendanceMarkStatus, AttendanceStudentRow } from './types'

const STATUS_OPTIONS: Array<{
  value: AttendanceMarkStatus
  label: string
  icon: typeof CheckCircleOutlineOutlined
  color: string
}> = [
  { value: 'present', label: 'Có mặt', icon: CheckCircleOutlineOutlined, color: '#10B981' },
  { value: 'absent', label: 'Vắng', icon: PersonOffOutlined, color: '#EF4444' },
  { value: 'late', label: 'Muộn', icon: ScheduleOutlined, color: '#F59E0B' },
  { value: 'excused', label: 'Có phép', icon: WarningAmberOutlined, color: '#4F8EF7' },
]

const EMPTY_STUDENTS: ClassStudent[] = []
const numberFormatter = new Intl.NumberFormat('vi-VN')

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác điểm danh chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác điểm danh chưa thành công.'
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(new Date(value))
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function statusColor(status: AttendanceMarkStatus) {
  return STATUS_OPTIONS.find((item) => item.value === status)?.color ?? '#4F8EF7'
}

function buildRows(students: ClassStudent[], records: AttendanceStudentRow[]) {
  const recordsByStudent = new Map(records.map((record) => [record.studentId, record]))
  return students.map<AttendanceStudentRow>((item) => {
    const record = recordsByStudent.get(item.student.id)
    return {
      studentId: item.student.id,
      fullName: item.student.fullName,
      userCode: item.student.userCode,
      email: item.student.email,
      status: record?.status ?? 'present',
      note: record?.note ?? '',
      recordId: record?.recordId,
      hasRecord: Boolean(record?.hasRecord),
    }
  })
}

function summarizeRows(rows: AttendanceStudentRow[]) {
  return rows.reduce(
    (acc, row) => {
      acc[row.status] += 1
      acc.total += 1
      return acc
    },
    { present: 0, absent: 0, late: 0, excused: 0, total: 0 },
  )
}

export function TeacherAttendanceDetailPage() {
  const { sessionId } = useParams({ from: '/teacher/attendance/$sessionId' })
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const teacherId = useAuthStore((state) => state.user?.id)
  const [draftOverrides, setDraftOverrides] = useState<Record<string, Partial<AttendanceStudentRow>>>({})

  const sessionQuery = useQuery({
    queryKey: ['teacher', 'attendance', 'session', teacherId, sessionId],
    enabled: Boolean(teacherId && sessionId),
    queryFn: () => getTeacherSessionById(teacherId ?? '', sessionId),
  })

  const session = sessionQuery.data

  const studentsQuery = useQuery({
    queryKey: ['teacher', 'attendance', 'students', session?.classId],
    enabled: Boolean(session?.classId),
    queryFn: () => getTeacherClassStudents(session?.classId ?? ''),
  })

  const attendanceQuery = useQuery({
    queryKey: ['teacher', 'attendance', 'detail', sessionId],
    enabled: Boolean(sessionId),
    queryFn: () => getTeacherSessionAttendance(sessionId),
  })

  const attendanceRows = useMemo<AttendanceStudentRow[]>(
    () =>
      (attendanceQuery.data?.records ?? []).map((record) => ({
        studentId: record.studentId,
        fullName: '',
        status: record.status,
        note: record.note,
        recordId: record.id,
        hasRecord: true,
      })),
    [attendanceQuery.data?.records],
  )

  const initialRows = useMemo(
    () => buildRows(studentsQuery.data ?? EMPTY_STUDENTS, attendanceRows),
    [studentsQuery.data, attendanceRows],
  )

  const draftRows = useMemo(
    () =>
      initialRows.map((row) => ({
        ...row,
        ...(draftOverrides[row.studentId] ?? {}),
      })),
    [initialRows, draftOverrides],
  )

  const draftSummary = useMemo(() => summarizeRows(draftRows), [draftRows])
  const alreadySubmitted =
    attendanceQuery.data?.attendanceStatus === 'submitted' || attendanceQuery.data?.records.some((record) => record.id)

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (alreadySubmitted) {
        await updateTeacherAttendanceRecords(sessionId, draftRows)
        return null
      }
      return markTeacherSessionAttendance(sessionId, draftRows)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher', 'attendance'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'dashboard'] }),
      ])
    },
  })

  const updateRow = (studentId: string, patch: Partial<AttendanceStudentRow>) => {
    setDraftOverrides((current) => ({
      ...current,
      [studentId]: {
        ...(current[studentId] ?? {}),
        ...patch,
      },
    }))
  }

  const markAll = (status: AttendanceMarkStatus) => {
    setDraftOverrides((current) =>
      draftRows.reduce<Record<string, Partial<AttendanceStudentRow>>>(
        (acc, row) => ({
          ...acc,
          [row.studentId]: {
            ...(current[row.studentId] ?? {}),
            status,
          },
        }),
        {},
      ),
    )
  }

  const isLoading = sessionQuery.isLoading || studentsQuery.isLoading || attendanceQuery.isLoading
  const error = sessionQuery.error ?? studentsQuery.error ?? attendanceQuery.error
  const metrics = [
    { label: 'Tổng học sinh', value: draftSummary.total, icon: GroupOutlined, color: '#4F8EF7' },
    { label: 'Có mặt', value: draftSummary.present, icon: CheckCircleOutlineOutlined, color: '#10B981' },
    { label: 'Vắng', value: draftSummary.absent, icon: PersonOffOutlined, color: '#EF4444' },
    { label: 'Muộn / phép', value: draftSummary.late + draftSummary.excused, icon: WarningAmberOutlined, color: '#F59E0B' },
  ]

  if (isLoading) {
    return (
      <Stack alignItems="center" py={10}>
        <CircularProgress />
      </Stack>
    )
  }

  if (error || !session) {
    return <Alert severity="error">{getErrorMessage(error)}</Alert>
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
                {session.className}
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Điểm danh buổi học
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                {formatDate(session.sessionDate)} · {session.startTime} - {session.endTime}
                {session.topic ? ` · ${session.topic}` : ''}
              </Typography>
            </Box>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackRounded />}
              sx={s.primaryAction}
              onClick={() => navigate({ to: '/teacher/attendance' })}
            >
              Quay lại
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveOutlined />}
              sx={s.primaryAction}
              disabled={draftRows.length === 0 || saveMutation.isPending}
              onClick={() => saveMutation.mutate()}
            >
              Lưu điểm danh
            </Button>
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

      {saveMutation.isError && <Alert severity="error">{getErrorMessage(saveMutation.error)}</Alert>}
      {saveMutation.isSuccess && <Alert severity="success">Đã lưu điểm danh buổi học.</Alert>}

      <Box sx={s.detailGrid}>
        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" spacing={2}>
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" mb={0.75}>
                  <EventNoteOutlined color="primary" />
                  <Typography variant="h6" fontWeight={950}>
                    Danh sách học sinh
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Chọn trạng thái cho từng học sinh, ghi chú lý do vắng hoặc đi muộn nếu cần.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Button variant="outlined" startIcon={<DoneAllOutlined />} onClick={() => markAll('present')}>
                  Tất cả có mặt
                </Button>
                <Button variant="outlined" color="warning" startIcon={<WarningAmberOutlined />} onClick={() => markAll('late')}>
                  Tất cả đi muộn
                </Button>
              </Stack>
            </Stack>
          </Paper>

          {draftRows.length === 0 ? (
            <Box sx={s.emptyState}>
              <GroupOutlined color="primary" />
              <Typography variant="subtitle1" fontWeight={900} mt={1}>
                Lớp chưa có học sinh
              </Typography>
              <Typography variant="body2" color="text.secondary" mt={0.5}>
                Cần có học sinh trong lớp trước khi điểm danh buổi học.
              </Typography>
            </Box>
          ) : (
            <Box sx={a.rosterGrid}>
              {draftRows.map((row, index) => {
                const color = statusColor(row.status)
                return (
                  <Paper key={row.studentId} elevation={0} sx={a.studentCard(color)}>
                    <Stack spacing={1.75}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box sx={a.avatar(color)}>{getInitials(row.fullName) || index + 1}</Box>
                        <Box minWidth={0} flex={1}>
                          <Typography fontWeight={950} noWrap>
                            {row.fullName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {row.userCode || row.email || row.studentId}
                          </Typography>
                        </Box>
                        {row.hasRecord && <Chip size="small" color="success" label="Đã lưu" />}
                      </Stack>

                      <ToggleButtonGroup
                        exclusive
                        fullWidth
                        value={row.status}
                        onChange={(_, value: AttendanceMarkStatus | null) => value && updateRow(row.studentId, { status: value })}
                        sx={a.statusToggle}
                      >
                        {STATUS_OPTIONS.map((option) => {
                          const Icon = option.icon
                          return (
                            <ToggleButton
                              key={option.value}
                              value={option.value}
                              sx={{
                                '&.Mui-selected': {
                                  bgcolor: option.color,
                                  borderColor: option.color,
                                  '&:hover': { bgcolor: option.color },
                                },
                              }}
                            >
                              <Icon fontSize="small" />
                              {option.label}
                            </ToggleButton>
                          )
                        })}
                      </ToggleButtonGroup>

                      <TextField
                        value={row.note}
                        onChange={(event) => updateRow(row.studentId, { note: event.target.value })}
                        size="small"
                        label="Ghi chú"
                        placeholder="Ví dụ: xin nghỉ có phép, đến muộn 10 phút..."
                        InputProps={{ startAdornment: <NotesOutlined fontSize="small" color="disabled" /> }}
                      />
                    </Stack>
                  </Paper>
                )
              })}
            </Box>
          )}
        </Stack>

        <Stack spacing={2}>
          <Paper elevation={0} sx={s.panel}>
            <Typography variant="h6" fontWeight={950}>
              Thông tin buổi học
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Stack spacing={1.5}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Lớp học
                </Typography>
                <Typography fontWeight={900}>{session.className}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Ngày học
                </Typography>
                <Typography fontWeight={900}>{formatDate(session.sessionDate)}</Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Thời gian
                </Typography>
                <Typography fontWeight={900}>
                  {session.startTime} - {session.endTime}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Trạng thái điểm danh
                </Typography>
                <Chip
                  sx={{ mt: 0.75 }}
                  color={alreadySubmitted ? 'success' : 'warning'}
                  label={alreadySubmitted ? 'Đã điểm danh' : 'Chưa điểm danh'}
                />
              </Box>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={a.actionBar}>
            <Stack spacing={1.5}>
              <Typography variant="subtitle1" fontWeight={950}>
                Sẵn sàng lưu
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Hệ thống sẽ {alreadySubmitted ? 'cập nhật từng học sinh' : 'gửi toàn bộ danh sách'} cho buổi học này.
              </Typography>
              <Button
                size="large"
                variant="contained"
                startIcon={<SaveOutlined />}
                disabled={draftRows.length === 0 || saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                {saveMutation.isPending ? 'Đang lưu...' : 'Lưu điểm danh'}
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
