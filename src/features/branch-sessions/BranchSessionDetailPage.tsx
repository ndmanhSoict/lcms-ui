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
import AddRounded from '@mui/icons-material/AddRounded'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import { AxiosError } from 'axios'
import { getClassroomOptions } from '@/features/branch-classrooms'
import { DocumentAttachment } from '@/components/documents'
import { createSession, getClassOptions, getSessionById, updateSession } from './branch-sessions.api'
import { branchSessionsStyles as s } from './branch-sessions.styles'
import { SessionFormDialog } from './SessionFormDialog'
import type { SessionFormValues } from './types'

const EMPTY_FORM: SessionFormValues = {
  classId: '',
  roomId: '',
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

function toDateInput(value?: string) {
  return value ? value.slice(0, 10) : ''
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(new Date(value))
}

export function BranchSessionDetailPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { sessionId } = useParams({ from: '/branch/sessions/$sessionId' })
  const [mode, setMode] = useState<'create' | 'edit'>('edit')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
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

  const sessionQuery = useQuery({
    queryKey: ['sessions', sessionId],
    queryFn: () => getSessionById(sessionId),
  })

  const classes = classesQuery.data ?? []
  const rooms = roomsQuery.data ?? []
  const session = sessionQuery.data
  const currentClass = classes.find((item) => item.id === session?.classId)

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

  const createMutation = useMutation({
    mutationFn: () => {
      const classOption = classes.find((item) => item.id === formValues.classId)
      if (!classOption) throw new Error('Không xác định được lớp học.')
      return createSession(formValues, classOption)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['sessions', sessionId] }),
      ])
      setIsDialogOpen(false)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!session || !currentClass) throw new Error('Không xác định được buổi học.')
      return updateSession(session.id, formValues, currentClass)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['sessions'] }),
        queryClient.invalidateQueries({ queryKey: ['sessions', sessionId] }),
      ])
      setIsDialogOpen(false)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const openEdit = () => {
    setMode('edit')
    setFormValues(editForm)
    setFormError(null)
    setIsDialogOpen(true)
  }

  const openCreate = () => {
    setMode('create')
    const selectedClass = classes.find((item) => item.id === session?.classId) ?? classes[0]
    setFormValues({ ...EMPTY_FORM, classId: selectedClass?.id ?? '', roomId: selectedClass?.roomId ?? '' })
    setFormError(null)
    setIsDialogOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (!formValues.classId || !formValues.roomId || !formValues.sessionDate || !formValues.startTime || !formValues.endTime) {
      setFormError('Vui lòng nhập lớp học, phòng học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    if (mode === 'edit') {
      updateMutation.mutate()
      return
    }
    createMutation.mutate()
  }

  if (sessionQuery.isLoading || classesQuery.isLoading || roomsQuery.isLoading) {
    return <Stack alignItems="center" py={8}><CircularProgress /></Stack>
  }

  if (!session) return <Alert severity="warning">Không tìm thấy buổi học.</Alert>

  return (
    <Stack sx={s.page}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'flex-start', md: 'center' }} justifyContent="space-between" gap={2}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button startIcon={<ArrowBackRounded />} onClick={() => navigate({ to: '/branch/sessions' })}>
            Buổi học
          </Button>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h4" fontWeight={900}>{formatDate(session.sessionDate)}</Typography>
              <Chip size="small" label={session.status} />
              <Chip size="small" color={session.attendanceStatus === 'submitted' ? 'success' : 'default'} label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'} />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {session.className} · {session.startTime} - {session.endTime}
            </Typography>
          </Box>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" startIcon={<AddRounded />} onClick={openCreate}>
            Thêm buổi học
          </Button>
          <Button variant="contained" startIcon={<EditOutlined />} onClick={openEdit}>
            Sửa buổi học
          </Button>
        </Stack>
      </Stack>

      <Box sx={s.summaryGrid}>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Lớp học</Typography><Typography variant="h6" fontWeight={900}>{session.className}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Giáo viên</Typography><Typography variant="h6" fontWeight={900}>{session.teacherName || session.teacherId || '-'}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Phòng học</Typography><Typography variant="h6" fontWeight={900}>{session.roomCode || '-'}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Thời gian</Typography><Typography variant="h6" fontWeight={900}>{session.startTime} - {session.endTime}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Điểm danh</Typography><Typography variant="h6" fontWeight={900}>{session.attendanceStatus === 'submitted' ? 'Đã nộp' : 'Đang chờ'}</Typography></Paper>
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Typography variant="subtitle2" fontWeight={800} mb={1}>Chi tiết buổi học</Typography>
        <Typography variant="body2" color="text.secondary">Mã lớp: {session.classCode || '-'}</Typography>
        <Typography variant="body2" color="text.secondary">Chủ đề: {session.topic || '-'}</Typography>
        <Typography variant="body2" color="text.secondary">Ngày tạo: {formatDate(session.createdAt)}</Typography>
      </Paper>

      <Paper elevation={0} sx={s.panel}>
        <Typography variant="subtitle2" fontWeight={900} mb={1.5}>Tài liệu buổi học</Typography>
        {session.materials.length === 0 ? (
          <Typography variant="body2" color="text.secondary">Chưa có tài liệu nào.</Typography>
        ) : (
          <Stack spacing={1}>
            {session.materials.map((material, index) => (
              <DocumentAttachment
                key={`${material.url}-${index}`}
                document={material}
                label={material.name || `Tài liệu ${index + 1}`}
              />
            ))}
          </Stack>
        )}
      </Paper>

      <SessionFormDialog
        open={isDialogOpen}
        mode={mode}
        values={formValues}
        classes={classes}
        rooms={rooms}
        classDisabled={mode === 'edit'}
        error={formError}
        isSaving={createMutation.isPending || updateMutation.isPending}
        onClose={() => setIsDialogOpen(false)}
        onChange={(field, value) =>
          setFormValues((current) => {
            if (field === 'classId') {
              const nextClass = classes.find((item) => item.id === value)
              return { ...current, classId: String(value), roomId: nextClass?.roomId || current.roomId }
            }
            return { ...current, [field]: value }
          })
        }
        onSubmit={handleSubmit}
      />
    </Stack>
  )
}
