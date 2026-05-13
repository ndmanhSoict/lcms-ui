import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import { AxiosError } from 'axios'
import { SessionFormDialog } from '@/features/branch-sessions/SessionFormDialog'
import type { SessionFormValues } from '@/features/branch-sessions/types'
import { useAuthStore } from '@/stores/authStore'
import {
  getTeacherClassOptions,
  getTeacherSessionById,
  updateTeacherSession,
} from './teacher-teaching.api'
import { teacherTeachingStyles as s } from './teacher-teaching.styles'

const EMPTY_FORM: SessionFormValues = {
  classId: '',
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: 'scheduled',
}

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

function toDateInput(value?: string) {
  return value ? value.slice(0, 10) : ''
}

function statusLabel(status?: string) {
  return {
    scheduled: 'Đã lên lịch',
    ongoing: 'Đang diễn ra',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }[status ?? 'scheduled']
}

export function TeacherSessionDetailPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { sessionId } = useParams({ from: '/teacher/sessions/$sessionId' })
  const teacherId = useAuthStore((state) => state.user?.id)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formValues, setFormValues] = useState<SessionFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classesQuery = useQuery({
    queryKey: ['teacher', 'class-options', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })

  const sessionQuery = useQuery({
    queryKey: ['teacher', 'sessions', sessionId, teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherSessionById(teacherId ?? '', sessionId),
  })

  const classes = classesQuery.data ?? []
  const session = sessionQuery.data
  const currentClass = classes.find((item) => item.id === session?.classId)

  const editForm = useMemo(
    () =>
      session
        ? {
            classId: session.classId,
            sessionDate: toDateInput(session.sessionDate),
            startTime: session.startTime,
            endTime: session.endTime,
            topic: session.topic,
            status: session.status,
          }
        : EMPTY_FORM,
    [session],
  )

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!session || !currentClass) throw new Error('Không xác định được buổi học.')
      return updateTeacherSession(session.id, formValues, currentClass)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions', sessionId] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'classes', session?.classId, 'sessions'] }),
      ])
      setIsDialogOpen(false)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const openEdit = () => {
    setFormValues(editForm)
    setFormError(null)
    setIsDialogOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (!formValues.classId || !formValues.sessionDate || !formValues.startTime || !formValues.endTime) {
      setFormError('Vui lòng nhập lớp học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    updateMutation.mutate()
  }

  if (sessionQuery.isLoading || classesQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (sessionQuery.isError || classesQuery.isError) {
    return <Alert severity="error">{getErrorMessage(sessionQuery.error ?? classesQuery.error)}</Alert>
  }

  if (!session) return <Alert severity="warning">Không tìm thấy buổi học.</Alert>

  const detailItems = [
    {
      label: 'Lớp học',
      value: session.className,
      helper: session.classCode || 'Chưa có mã lớp',
      icon: ClassOutlined,
      color: '#10B981',
    },
    {
      label: 'Ngày học',
      value: formatDate(session.sessionDate),
      helper: `${session.startTime} - ${session.endTime}`,
      icon: ScheduleOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Điểm danh',
      value: session.attendanceStatus === 'submitted' ? 'Đã nộp' : 'Đang chờ',
      helper: 'Trạng thái sau buổi học',
      icon: FactCheckOutlined,
      color: session.attendanceStatus === 'submitted' ? '#10B981' : '#F59E0B',
    },
    {
      label: 'Trạng thái',
      value: statusLabel(session.status),
      helper: 'Có thể cập nhật trong modal',
      icon: EventAvailableOutlined,
      color: '#7C3AED',
    },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#4F8EF7')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <EventAvailableOutlined />
            </Box>
            <Box>
              <Button
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate({ to: '/teacher/sessions' })}
                sx={{ color: 'common.white', px: 0, fontWeight: 900 }}
              >
                Tiết học
              </Button>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                {formatDate(session.sessionDate)}
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                {session.className} · {session.startTime} - {session.endTime} · {session.topic || 'Chưa có chủ đề'}
              </Typography>
            </Box>
          </Stack>
          <Button variant="contained" startIcon={<EditOutlined />} sx={s.primaryAction} onClick={openEdit}>
            Sửa buổi học
          </Button>
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {detailItems.map((item) => {
          const Icon = item.icon
          return (
            <Paper key={item.label} elevation={0} sx={s.metricCard(item.color)}>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={s.iconBox(item.color)}>
                  <Icon />
                </Box>
                <Box minWidth={0}>
                  <Typography variant="body2" color="text.secondary" fontWeight={800}>
                    {item.label}
                  </Typography>
                  <Typography variant="h6" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
                    {item.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.helper}
                  </Typography>
                </Box>
              </Stack>
            </Paper>
          )
        })}
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <NotesOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={950}>
            Nội dung buổi học
          </Typography>
        </Stack>
        <Typography variant="body1" fontWeight={800}>
          {session.topic || 'Chưa có chủ đề'}
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={1}>
          Ngày tạo: {formatDate(session.createdAt)}
        </Typography>
        <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
          <Chip size="small" label={statusLabel(session.status)} />
          <Chip
            size="small"
            color={session.attendanceStatus === 'submitted' ? 'success' : 'default'}
            label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'}
          />
        </Stack>
      </Paper>

      <SessionFormDialog
        open={isDialogOpen}
        mode="edit"
        values={formValues}
        classes={classes}
        classDisabled
        error={formError}
        isSaving={updateMutation.isPending}
        onClose={() => setIsDialogOpen(false)}
        onChange={(field, value) => setFormValues((current) => ({ ...current, [field]: value }))}
        onSubmit={handleSubmit}
      />
    </Stack>
  )
}
