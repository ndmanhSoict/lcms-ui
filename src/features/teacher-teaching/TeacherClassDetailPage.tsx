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
  Tab,
  Tabs,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import AutoStoriesOutlined from '@mui/icons-material/AutoStoriesOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import { AxiosError } from 'axios'
import { getClassroomOptions } from '@/features/branch-classrooms'
import { SessionFormDialog } from '@/features/branch-sessions/SessionFormDialog'
import type { ClassOption, SessionFormValues, SessionItem } from '@/features/branch-sessions/types'
import { useAuthStore } from '@/stores/authStore'
import {
  createTeacherSession,
  getTeacherClassById,
  getTeacherClassSessions,
  getTeacherClassStudents,
} from './teacher-teaching.api'
import { teacherTeachingStyles as s } from './teacher-teaching.styles'

const EMPTY_SESSION_FORM: SessionFormValues = {
  classId: '',
  roomId: '',
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: 'scheduled',
}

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

function toClassOption(item: {
  id: string
  name: string
  code: string
  branchId: string
  teacherId: string
  teacherName?: string
  roomId: string
  roomCode: string
  roomCapacity: number
}): ClassOption {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    branchId: item.branchId,
    teacherId: item.teacherId,
    teacherName: item.teacherName,
    roomId: item.roomId,
    roomCode: item.roomCode,
    roomCapacity: item.roomCapacity,
  }
}

function sessionStatusChip(session: SessionItem) {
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

export function TeacherClassDetailPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { classId } = useParams({ from: '/teacher/my-classes/$classId' })
  const teacherId = useAuthStore((state) => state.user?.id)
  const [tab, setTab] = useState(0)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [formValues, setFormValues] = useState<SessionFormValues>(EMPTY_SESSION_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classQuery = useQuery({
    queryKey: ['teacher', 'classes', classId, teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassById(classId, teacherId ?? ''),
  })

  const item = classQuery.data
  const classOption = item ? toClassOption(item) : null

  const roomsQuery = useQuery({
    queryKey: ['teacher', 'classrooms', 'options'],
    queryFn: () => getClassroomOptions(),
  })
  const roomOptions = useMemo(() => {
    const rooms = roomsQuery.data ?? []
    if (!classOption?.roomId || rooms.some((room) => room.id === classOption.roomId)) return rooms
    return [
      ...rooms,
      {
        id: classOption.roomId,
        branchId: classOption.branchId,
        code: classOption.roomCode || 'Phòng mặc định',
        capacity: classOption.roomCapacity,
        detail: '',
        isActive: true,
      },
    ]
  }, [classOption, roomsQuery.data])

  const studentsQuery = useQuery({
    queryKey: ['teacher', 'classes', classId, 'students'],
    enabled: Boolean(item),
    queryFn: () => getTeacherClassStudents(classId),
  })

  const sessionsQuery = useQuery({
    queryKey: ['teacher', 'classes', classId, 'sessions'],
    enabled: Boolean(classOption),
    queryFn: () => getTeacherClassSessions({ classOption: classOption as ClassOption, page: 1, limit: 100 }),
  })

  const students = studentsQuery.data ?? []
  const sessions = sessionsQuery.data?.data ?? EMPTY_SESSIONS

  const summary = useMemo(
    () => ({
      totalSessions: sessions.length,
      pendingAttendance: sessions.filter((session) => session.attendanceStatus === 'pending').length,
      completed: sessions.filter((session) => session.status === 'completed').length,
    }),
    [sessions],
  )

  const createMutation = useMutation({
    mutationFn: () => {
      if (!classOption) throw new Error('Không xác định được lớp học.')
      return createTeacherSession(formValues, classOption)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher', 'classes', classId, 'sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions'] }),
      ])
      setIsCreateOpen(false)
      setFormValues(EMPTY_SESSION_FORM)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const openCreate = () => {
    setFormValues({ ...EMPTY_SESSION_FORM, classId, roomId: classOption?.roomId ?? '' })
    setFormError(null)
    setIsCreateOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (!formValues.classId || !formValues.roomId || !formValues.sessionDate || !formValues.startTime || !formValues.endTime) {
      setFormError('Vui lòng nhập lớp học, phòng học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    createMutation.mutate()
  }

  if (classQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (classQuery.isError) return <Alert severity="error">{getErrorMessage(classQuery.error)}</Alert>
  if (!item || !classOption) return <Alert severity="warning">Không tìm thấy lớp học.</Alert>

  const metrics = [
    { label: 'Học sinh', value: item.studentCount, icon: GroupsOutlined, color: '#F59E0B' },
    { label: 'Buổi học', value: summary.totalSessions, icon: EventAvailableOutlined, color: '#4F8EF7' },
    { label: 'Chờ điểm danh', value: summary.pendingAttendance, icon: FactCheckOutlined, color: '#EF4444' },
    { label: 'Hoàn thành', value: summary.completed, icon: AutoStoriesOutlined, color: '#10B981' },
  ]

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#10B981')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <MenuBookOutlined />
            </Box>
            <Box>
              <Button
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate({ to: '/teacher/my-classes' })}
                sx={{ color: 'common.white', px: 0, fontWeight: 900 }}
              >
                Lớp học
              </Button>
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                  {item.name}
                </Typography>
                <Chip
                  size="small"
                  color={item.status === 'active' ? 'success' : 'default'}
                  label={item.status === 'active' ? 'Đang học' : 'Đã đóng'}
                />
              </Stack>
              <Typography variant="body2" sx={s.heroText}>
                {item.code || 'N/A'} · {item.subjectName || 'Chưa cập nhật môn học'} · {item.schedule || 'Chưa có lịch cố định'}
              </Typography>
            </Box>
          </Stack>
          <Button startIcon={<AddRounded />} sx={s.primaryAction} onClick={openCreate}>
            Tạo buổi học
          </Button>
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

      <Paper elevation={0} sx={s.panel}>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable">
          <Tab label="Thông tin lớp" />
          <Tab label="Học sinh" />
          <Tab label="Buổi học" />
        </Tabs>
        <Divider sx={{ my: 2 }} />

        {tab === 0 && (
          <Box sx={s.infoGrid}>
            <Paper variant="outlined" sx={s.listItem}>
              <Typography variant="body2" color="text.secondary">Mã lớp</Typography>
              <Typography variant="h6" fontWeight={950}>{item.code || 'N/A'}</Typography>
            </Paper>
            <Paper variant="outlined" sx={s.listItem}>
              <Typography variant="body2" color="text.secondary">Môn học</Typography>
              <Typography variant="h6" fontWeight={950}>{item.subjectName || '-'}</Typography>
            </Paper>
            <Paper variant="outlined" sx={s.listItem}>
              <Typography variant="body2" color="text.secondary">Lịch học</Typography>
              <Typography variant="h6" fontWeight={950}>{item.schedule || '-'}</Typography>
            </Paper>
            <Paper variant="outlined" sx={s.listItem}>
              <Typography variant="body2" color="text.secondary">Thời gian khóa</Typography>
              <Typography variant="h6" fontWeight={950}>
                {formatDate(item.startDate)} - {formatDate(item.endDate)}
              </Typography>
            </Paper>
          </Box>
        )}

        {tab === 1 && (
          <Stack spacing={1.5}>
            {studentsQuery.isLoading ? (
              <CircularProgress size={24} />
            ) : students.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Chưa có học sinh trong lớp.</Typography>
            ) : (
              students.map((entry) => (
                <Paper key={entry.enrollmentId || entry.student.id} variant="outlined" sx={s.listItem}>
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                    <Box>
                      <Typography fontWeight={950}>{entry.student.fullName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {entry.student.userCode || entry.student.email || '-'}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Vào lớp {formatDate(entry.enrolledAt)}
                    </Typography>
                  </Stack>
                </Paper>
              ))
            )}
          </Stack>
        )}

        {tab === 2 && (
          <Stack spacing={1.5}>
            {sessionsQuery.isLoading ? (
              <CircularProgress size={24} />
            ) : sessions.length === 0 ? (
              <Box sx={s.emptyState}>
                <ScheduleOutlined color="primary" />
                <Typography variant="subtitle1" fontWeight={900} mt={1}>Chưa có buổi học</Typography>
                <Typography variant="body2" color="text.secondary" mt={0.5}>
                  Dùng nút tạo buổi học để lên lịch cho lớp này.
                </Typography>
              </Box>
            ) : (
              sessions.map((session) => (
                <Paper
                  key={session.id}
                  variant="outlined"
                  sx={{ ...s.listItem, cursor: 'pointer' }}
                  onClick={() => navigate({ to: '/teacher/sessions/$sessionId', params: { sessionId: session.id } })}
                >
                  <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                    <Box>
                      <Typography fontWeight={950}>
                        {formatDate(session.sessionDate)} · {session.startTime} - {session.endTime}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {session.topic || 'Chưa có chủ đề'}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {sessionStatusChip(session)}
                      <Chip
                        size="small"
                        color={session.attendanceStatus === 'submitted' ? 'success' : 'default'}
                        label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'}
                      />
                    </Stack>
                  </Stack>
                </Paper>
              ))
            )}
          </Stack>
        )}
      </Paper>

      <SessionFormDialog
        open={isCreateOpen}
        mode="create"
        values={formValues}
        classes={[classOption]}
        rooms={roomOptions}
        classDisabled
        error={formError}
        isSaving={createMutation.isPending}
        onClose={() => setIsCreateOpen(false)}
        onChange={(field, value) => setFormValues((current) => ({ ...current, [field]: value }))}
        onSubmit={handleSubmit}
      />
    </Stack>
  )
}
