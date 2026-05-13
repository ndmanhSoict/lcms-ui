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
import AddRounded from '@mui/icons-material/AddRounded'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import { AxiosError } from 'axios'
import { createSession, getClassOptions, getSessions } from './branch-sessions.api'
import { branchSessionsStyles as s } from './branch-sessions.styles'
import { SessionFormDialog } from './SessionFormDialog'
import type { SessionFormValues, SessionItem } from './types'

type ViewMode = 'list' | 'card'

const EMPTY_SESSIONS: SessionItem[] = []
const EMPTY_FORM: SessionFormValues = {
  classId: '',
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
  status: 'scheduled',
}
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

  return <Chip size="small" color={session.status === 'completed' ? 'success' : session.status === 'cancelled' ? 'default' : 'primary'} label={label} />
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

export function BranchSessionsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [viewMode, setViewMode] = useState<ViewMode>('list')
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

  const sessionsQuery = useQuery({
    queryKey: ['sessions', { page, classId, from, to }],
    queryFn: () => getSessions({ page, limit: 10, classId: classId || undefined, from: from || undefined, to: to || undefined }),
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
    setFormValues({ ...EMPTY_FORM, classId: classId || classes[0]?.id || '' })
    setFormError(null)
    setIsCreateOpen(true)
  }

  const handleSubmit = () => {
    setFormError(null)
    if (!formValues.classId || !formValues.sessionDate || !formValues.startTime || !formValues.endTime) {
      setFormError('Vui lòng chọn lớp học, ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    createMutation.mutate()
  }

  const goDetail = (session: SessionItem) => {
    navigate({ to: '/branch/sessions/$sessionId', params: { sessionId: session.id } })
  }

  const renderSessionMeta = (session: SessionItem) => (
    <Box sx={s.infoGrid}>
      <Typography variant="body2" color="text.secondary">Lớp: <strong>{session.className}</strong></Typography>
      <Typography variant="body2" color="text.secondary">Giáo viên: <strong>{session.teacherName || session.teacherId || '-'}</strong></Typography>
      <Typography variant="body2" color="text.secondary">Thời gian: <strong>{session.startTime} - {session.endTime}</strong></Typography>
      <Typography variant="body2" color="text.secondary">Chủ đề: <strong>{session.topic || '-'}</strong></Typography>
    </Box>
  )

  return (
    <Stack sx={s.page}>
      <Box sx={s.header}>
        <Box>
          <Typography variant="h4" fontWeight={900}>Các buổi học</Typography>
          <Typography variant="body2" sx={s.subtitle}>
            Theo dõi lịch buổi học theo từng lớp, kiểm tra trạng thái điểm danh và tạo buổi học mới cho cơ sở.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRounded />} sx={s.primaryAction} onClick={openCreate}>
          Thêm buổi học
        </Button>
      </Box>

      <Box sx={s.summaryGrid}>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Tổng buổi học</Typography><Typography variant="h5" fontWeight={900}>{numberFormatter.format(summary.total)}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Đã lên lịch</Typography><Typography variant="h5" fontWeight={900} color="primary.main">{numberFormatter.format(summary.scheduled)}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Hoàn thành</Typography><Typography variant="h5" fontWeight={900} color="success.main">{numberFormatter.format(summary.completed)}</Typography></Paper>
        <Paper elevation={0} sx={s.panel}><Typography variant="body2" color="text.secondary">Chưa điểm danh</Typography><Typography variant="h5" fontWeight={900} color="warning.main">{numberFormatter.format(summary.pendingAttendance)}</Typography></Paper>
      </Box>

      <Box sx={s.toolbar}>
        <Box sx={s.toolbarLeft}>
          <FormControl size="small" sx={{ minWidth: 220 }}>
            <InputLabel>Lớp học</InputLabel>
            <Select value={classId} label="Lớp học" onChange={(event) => { setClassId(event.target.value); setPage(1) }}>
              <MenuItem value="">Tất cả lớp</MenuItem>
              {classes.map((item) => <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField label="Từ ngày" type="date" size="small" value={from} onChange={(event) => { setFrom(event.target.value); setPage(1) }} InputLabelProps={{ shrink: true }} />
          <TextField label="Đến ngày" type="date" size="small" value={to} onChange={(event) => { setTo(event.target.value); setPage(1) }} InputLabelProps={{ shrink: true }} />
          <Button variant="outlined" onClick={() => { setFrom(toDateInput(new Date())); setTo(toDateInput(new Date())); setPage(1) }}>
            Hôm nay
          </Button>
        </Box>
        <ToggleButtonGroup exclusive size="small" value={viewMode} onChange={(_, value: ViewMode | null) => value && setViewMode(value)}>
          <ToggleButton value="list" aria-label="Xem dạng danh sách"><Tooltip title="Danh sách"><ListRounded fontSize="small" /></Tooltip></ToggleButton>
          <ToggleButton value="card" aria-label="Xem dạng thẻ"><Tooltip title="Thẻ"><GridViewRounded fontSize="small" /></Tooltip></ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {sessionsQuery.isError && <Alert severity="error">{getErrorMessage(sessionsQuery.error)}</Alert>}
      {sessionsQuery.isLoading || classesQuery.isLoading ? (
        <Stack alignItems="center" py={8}><CircularProgress /></Stack>
      ) : sessions.length === 0 ? (
        <Box sx={s.emptyState}>
          <EventAvailableOutlined color="primary" />
          <Typography variant="subtitle1" fontWeight={800} mt={1}>Chưa có buổi học phù hợp</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>Thử đổi bộ lọc hoặc thêm buổi học mới.</Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {sessions.map((session) => (
            <Paper key={session.id} elevation={0} sx={s.sessionCard} onClick={() => goDetail(session)}>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
                  <Box component="span" sx={s.codeBadge}>{session.classCode || 'N/A'}</Box>
                  <Stack direction="row" spacing={1}>{statusChip(session)}{attendanceChip(session)}</Stack>
                </Stack>
                <Box>
                  <Typography variant="h6" fontWeight={900}>{formatDate(session.sessionDate)}</Typography>
                  <Typography variant="body2" color="text.secondary">{session.startTime} - {session.endTime}</Typography>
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
                  <TableCell>Buổi học</TableCell>
                  <TableCell>Lớp</TableCell>
                  <TableCell>Giáo viên</TableCell>
                  <TableCell>Chủ đề</TableCell>
                  <TableCell>Trạng thái</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id} hover sx={s.clickableRow} onClick={() => goDetail(session)}>
                    <TableCell><Typography fontWeight={800}>{formatDate(session.sessionDate)}</Typography><Typography variant="body2" color="text.secondary">{session.startTime} - {session.endTime}</Typography></TableCell>
                    <TableCell>{session.className}</TableCell>
                    <TableCell>{session.teacherName || session.teacherId || '-'}</TableCell>
                    <TableCell>{session.topic || '-'}</TableCell>
                    <TableCell><Stack direction="row" spacing={1}>{statusChip(session)}{attendanceChip(session)}</Stack></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {meta && meta.totalPages > 1 && (
        <Box sx={s.pagination}>
          <Typography variant="body2" color="text.secondary">{numberFormatter.format(meta.totalItems)} buổi học</Typography>
          <Pagination page={meta.currentPage} count={meta.totalPages} color="primary" onChange={(_, value) => setPage(value)} />
        </Box>
      )}

      <SessionFormDialog
        open={isCreateOpen}
        mode="create"
        values={formValues}
        classes={classes}
        error={formError}
        isSaving={createMutation.isPending}
        onClose={() => setIsCreateOpen(false)}
        onChange={(field, value) => setFormValues((current) => ({ ...current, [field]: value }))}
        onSubmit={handleSubmit}
      />
    </Stack>
  )
}
