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
  Typography,
} from '@mui/material'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import AttachFileOutlined from '@mui/icons-material/AttachFileOutlined'
import ClassOutlined from '@mui/icons-material/ClassOutlined'
import CloudUploadOutlined from '@mui/icons-material/CloudUploadOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import MeetingRoomOutlined from '@mui/icons-material/MeetingRoomOutlined'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import { AxiosError } from 'axios'
import { DocumentAttachment } from '@/components/documents'
import { FileUploadPreviewGrid } from '@/features/assignments/FileUploadPreviewGrid'
import { getClassroomOptions } from '@/features/branch-classrooms'
import { SessionFormDialog } from '@/features/branch-sessions/SessionFormDialog'
import type { SessionFormValues, SessionMaterial } from '@/features/branch-sessions/types'
import { useAuthStore } from '@/stores/authStore'
import {
  getTeacherClassOptions,
  getTeacherSessionById,
  updateTeacherSession,
  uploadTeacherSessionMaterial,
} from './teacher-teaching.api'
import { teacherTeachingStyles as s } from './teacher-teaching.styles'

const EMPTY_FORM: SessionFormValues = {
  classId: '',
  roomId: '',
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: 'scheduled',
}

const API_ORIGIN = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace('/api/v1', '')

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

function formatFileSize(value?: number) {
  if (!value) return ''
  if (value < 1024 * 1024) return `${Math.max(1, Math.round(value / 1024))} KB`
  return `${(value / 1024 / 1024).toFixed(1)} MB`
}

function resolveMaterialUrl(url: string) {
  if (!url) return '#'
  if (/^https?:\/\//i.test(url)) return url
  return `${API_ORIGIN}${url}`
}

export function TeacherSessionDetailPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { sessionId } = useParams({ from: '/teacher/sessions/$sessionId' })
  const teacherId = useAuthStore((state) => state.user?.id)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formValues, setFormValues] = useState<SessionFormValues>(EMPTY_FORM)
  const [formError, setFormError] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const classesQuery = useQuery({
    queryKey: ['teacher', 'class-options', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })

  const roomsQuery = useQuery({
    queryKey: ['teacher', 'classrooms', 'options'],
    queryFn: () => getClassroomOptions(),
  })

  const sessionQuery = useQuery({
    queryKey: ['teacher', 'sessions', sessionId, teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherSessionById(teacherId ?? '', sessionId),
  })

  const classes = classesQuery.data ?? []
  const rooms = roomsQuery.data ?? []
  const session = sessionQuery.data
  const currentClass = classes.find((item) => item.id === session?.classId)
  const dialogRooms = useMemo(() => {
    if (!session?.roomId || rooms.some((room) => room.id === session.roomId)) return rooms
    return [
      ...rooms,
      {
        id: session.roomId,
        branchId: session.branchId,
        code: session.roomCode || 'Phòng hiện tại',
        capacity: session.roomCapacity,
        detail: '',
        isActive: true,
      },
    ]
  }, [rooms, session])

  const editForm = useMemo(
    () =>
      session
        ? {
            classId: session.classId,
            roomId: session.roomId,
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

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!selectedFile) throw new Error('Vui lòng chọn file ảnh, PDF hoặc Word.')
      return uploadTeacherSessionMaterial({
        sessionId,
        file: selectedFile,
        name: selectedFile.name,
      })
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'sessions', sessionId] }),
        queryClient.invalidateQueries({ queryKey: ['teacher', 'classes', session?.classId, 'sessions'] }),
      ])
      setSelectedFile(null)
      setUploadError(null)
    },
    onError: (error) => setUploadError(getErrorMessage(error)),
  })

  const openEdit = () => {
    setFormValues(editForm)
    setFormError(null)
    setIsDialogOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (!formValues.classId || !formValues.roomId || !formValues.sessionDate || !formValues.startTime || !formValues.endTime) {
      setFormError('Vui lòng nhập lớp học, phòng học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    updateMutation.mutate()
  }

  const handleSelectFile = (file?: File) => {
    setUploadError(null)
    if (!file) {
      setSelectedFile(null)
      return
    }
    const isWord =
      file.type === 'application/msword' ||
      file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      /\.(doc|docx)$/i.test(file.name)
    const isAllowed = file.type === 'application/pdf' || file.type.startsWith('image/') || isWord
    if (!isAllowed) {
      setSelectedFile(null)
      setUploadError('Chỉ hỗ trợ file ảnh, PDF hoặc Word.')
      return
    }
    setSelectedFile(file)
  }

  if (sessionQuery.isLoading || classesQuery.isLoading || roomsQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (sessionQuery.isError || classesQuery.isError || roomsQuery.isError) {
    return <Alert severity="error">{getErrorMessage(sessionQuery.error ?? classesQuery.error ?? roomsQuery.error)}</Alert>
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
      label: 'Phòng học',
      value: session.roomCode || 'Chưa có phòng',
      helper: session.roomCapacity ? `${session.roomCapacity} chỗ ngồi` : 'Thông tin phòng học',
      icon: MeetingRoomOutlined,
      color: '#4F8EF7',
    },
    {
      label: 'Thời gian',
      value: `${session.startTime} - ${session.endTime}`,
      helper: formatDate(session.sessionDate),
      icon: ScheduleOutlined,
      color: '#0EA5E9',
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
                {session.className} · {session.roomCode || 'Chưa có phòng'} · {session.startTime} - {session.endTime}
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

      <Box sx={s.detailGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Stack direction="row" spacing={1} alignItems="center" mb={2}>
            <NotesOutlined color="primary" />
            <Typography variant="subtitle1" fontWeight={950}>
              Nội dung buổi học
            </Typography>
          </Stack>
          <Typography variant="h6" fontWeight={950} sx={{ overflowWrap: 'anywhere' }}>
            {session.topic || 'Chưa có chủ đề'}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1.25}>
            Lớp {session.className} học ngày {formatDate(session.sessionDate)} tại phòng {session.roomCode || '-'}.
          </Typography>
          <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
            <Chip size="small" label={statusLabel(session.status)} />
            <Chip size="small" label={session.classCode || 'Chưa có mã lớp'} />
            <Chip
              size="small"
              color={session.attendanceStatus === 'submitted' ? 'success' : 'warning'}
              label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'}
            />
          </Stack>
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          <Typography variant="subtitle1" fontWeight={950} mb={2}>
            Thao tác nhanh
          </Typography>
          <Stack spacing={1.25}>
            <Button
              variant="outlined"
              startIcon={<FactCheckOutlined />}
              onClick={() => navigate({ to: '/teacher/attendance/$sessionId', params: { sessionId: session.id } })}
              fullWidth
            >
              Điểm danh buổi học
            </Button>
            <Button variant="outlined" startIcon={<EditOutlined />} onClick={openEdit} fullWidth>
              Chỉnh lịch và phòng
            </Button>
          </Stack>
          <Divider sx={{ my: 2 }} />
          <Typography variant="body2" color="text.secondary">
            Ngày tạo: {formatDate(session.createdAt)}
          </Typography>
        </Paper>
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Stack direction={{ xs: 'column', md: 'row' }} gap={2} justifyContent="space-between" mb={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <AttachFileOutlined color="primary" />
            <Box>
              <Typography variant="subtitle1" fontWeight={950}>
                Tài liệu buổi học
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Tải ảnh, PDF hoặc Word; học sinh sẽ nhận thông báo realtime.
              </Typography>
            </Box>
          </Stack>

          <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} alignItems={{ xs: 'stretch', sm: 'center' }}>
            <Button component="label" startIcon={<AttachFileOutlined />} variant="outlined">
              Chọn file
              <Box
                component="input"
                type="file"
                accept="image/*,application/pdf,.doc,.docx"
                sx={{ display: 'none' }}
                onChange={(event) => handleSelectFile(event.target.files?.[0])}
              />
            </Button>
            <Button
              variant="contained"
              startIcon={<CloudUploadOutlined />}
              disabled={!selectedFile || uploadMutation.isPending}
              onClick={() => uploadMutation.mutate()}
            >
              Tải lên
            </Button>
          </Stack>
        </Stack>

        {selectedFile && (
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={850} display="block" mb={1}>
              File đã chọn
            </Typography>
            <FileUploadPreviewGrid files={[selectedFile]} onRemove={() => setSelectedFile(null)} />
          </Box>
        )}
        {uploadError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {uploadError}
          </Alert>
        )}

        {(session.materials ?? []).length === 0 ? (
          <Box sx={s.emptyState}>
            <Typography variant="subtitle2" fontWeight={900}>
              Chưa có tài liệu nào
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={0.75}>
              Tài liệu sau khi tải lên sẽ xuất hiện tại đây.
            </Typography>
          </Box>
        ) : (
          <Stack divider={<Divider flexItem />} spacing={1.25}>
            {session.materials.map((material: SessionMaterial) => (
              <Stack
                key={`${material.url}-${material.name}`}
                direction={{ xs: 'column', sm: 'row' }}
                gap={1.5}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
              >
                <Stack direction="row" spacing={1.25} alignItems="center" minWidth={0}>
                  <Box sx={s.iconBox('#4F8EF7')}>
                    <AttachFileOutlined />
                  </Box>
                  <Box minWidth={0}>
                    <Typography variant="body2" fontWeight={900} sx={{ overflowWrap: 'anywhere' }}>
                      {material.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatFileSize(material.size) || 'Tài liệu học tập'}
                    </Typography>
                  </Box>
                </Stack>
                <DocumentAttachment
                  document={{ ...material, url: resolveMaterialUrl(material.url) }}
                  label="Xem trước"
                  variant="text"
                />
              </Stack>
            ))}
          </Stack>
        )}
      </Paper>

      <SessionFormDialog
        open={isDialogOpen}
        mode="edit"
        values={formValues}
        classes={classes}
        rooms={dialogRooms}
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
