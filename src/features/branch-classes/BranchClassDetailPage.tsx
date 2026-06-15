import { FormEvent, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from '@tanstack/react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GroupAddOutlined from '@mui/icons-material/GroupAddOutlined'
import LockOutlined from '@mui/icons-material/LockOutlined'
import PersonRemoveOutlined from '@mui/icons-material/PersonRemoveOutlined'
import SaveOutlined from '@mui/icons-material/SaveOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { AppDialogActions, AppDialogHeader, dialogContentSx } from '@/components/dialog'
import {
  addEnrollment,
  closeClass,
  createSession,
  getClassById,
  getClassSessions,
  getClassStudents,
  getStudents,
  getTeachers,
  leaveClass,
  updateClass,
} from './branch-classes.api'
import { branchClassesStyles as s } from './branch-classes.styles'
import type { ClassFormValues, ClassStudent, SessionFormValues, UserOption } from './types'

const EMPTY_TEACHERS: UserOption[] = []
const EMPTY_STUDENTS: UserOption[] = []
const EMPTY_CLASS_STUDENTS: ClassStudent[] = []
const EMPTY_CLASS_FORM: ClassFormValues = {
  name: '',
  code: '',
  teacherId: '',
  subjectName: '',
  classType: 'ongoing',
  maxStudents: '',
  schedule: '',
  scheduleDays: [],
  startTime: '',
  endTime: '',
  startDate: '',
  endDate: '',
  tuitionFee: '',
}
const EMPTY_SESSION_FORM: SessionFormValues = {
  sessionDate: '',
  startTime: '',
  endTime: '',
  topic: '',
}

const numberFormatter = new Intl.NumberFormat('vi-VN')
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function toDateInput(value?: string) {
  if (!value) return ''
  return value.slice(0, 10)
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN').format(new Date(value))
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value || 0)
}

export function BranchClassDetailPage() {
  const navigate = useNavigate()
  const { classId } = useParams({ from: '/branch/classes/$classId' })
  const queryClient = useQueryClient()
  const userBranchId = useAuthStore((state) => state.user?.branchId)
  const [tab, setTab] = useState(0)
  const [classFormDraft, setClassFormDraft] = useState<ClassFormValues | null>(null)
  const [studentId, setStudentId] = useState('')
  const [leaveReason, setLeaveReason] = useState('')
  const [leavingStudent, setLeavingStudent] = useState<ClassStudent | null>(null)
  const [sessionForm, setSessionForm] = useState<SessionFormValues>(EMPTY_SESSION_FORM)
  const [formError, setFormError] = useState<string | null>(null)

  const classQuery = useQuery({
    queryKey: ['classes', classId],
    queryFn: () => getClassById(classId),
  })

  const teachersQuery = useQuery({
    queryKey: ['teachers', 'options'],
    queryFn: () => getTeachers(),
  })

  const studentsOptionsQuery = useQuery({
    queryKey: ['students', 'options'],
    queryFn: () => getStudents(),
  })

  const classStudentsQuery = useQuery({
    queryKey: ['classes', classId, 'students'],
    queryFn: () => getClassStudents(classId),
  })

  const sessionsQuery = useQuery({
    queryKey: ['classes', classId, 'sessions'],
    queryFn: () => getClassSessions(classId),
  })

  const item = classQuery.data
  const teachers = teachersQuery.data ?? EMPTY_TEACHERS
  const students = studentsOptionsQuery.data ?? EMPTY_STUDENTS
  const classStudents = classStudentsQuery.data?.data ?? EMPTY_CLASS_STUDENTS
  const sessions = sessionsQuery.data?.data ?? []

  const classForm = useMemo(
    () =>
      classFormDraft ??
      (item
        ? {
            code: item.code,
            name: item.name,
            teacherId: item.teacherId,
            subjectName: item.subjectName,
            classType: item.classType,
            maxStudents: item.maxStudents ? String(item.maxStudents) : '',
            schedule: item.schedule,
            scheduleDays: item.weeklySchedule.map((slot) => slot.dayOfWeek),
            startTime: item.weeklySchedule[0]?.startTime ?? '',
            endTime: item.weeklySchedule[0]?.endTime ?? '',
            startDate: toDateInput(item.startDate),
            endDate: toDateInput(item.endDate),
            tuitionFee: String(item.tuitionFee || ''),
          }
        : EMPTY_CLASS_FORM),
    [classFormDraft, item],
  )

  const availableStudents = useMemo(() => {
    const enrolled = new Set(classStudents.map((entry) => entry.student.id))
    return students.filter((student) => !enrolled.has(student.id))
  }, [classStudents, students])

  const updateMutation = useMutation({
    mutationFn: () => {
      const branchId = item?.branchId || userBranchId
      if (!branchId) {
        throw new Error('Không xác định được cơ sở của lớp học.')
      }
      return updateClass(classId, classForm, branchId)
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['classes'] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId] }),
      ])
      setClassFormDraft(null)
      setFormError(null)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const closeMutation = useMutation({
    mutationFn: () => closeClass(classId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['classes'] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId] }),
      ])
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const addStudentMutation = useMutation({
    mutationFn: () => {
      const branchId = item?.branchId || userBranchId
      if (!branchId) {
        throw new Error('Không xác định được cơ sở của lớp học.')
      }
      if (!studentId) {
        throw new Error('Vui lòng chọn học sinh cần thêm vào lớp.')
      }

      return addEnrollment({ classId, studentId, branchId })
    },
    onSuccess: async () => {
      setStudentId('')
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['classes'] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId, 'students'] }),
      ])
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const leaveMutation = useMutation({
    mutationFn: (entry: ClassStudent) => {
      const branchId = entry.branchId || item?.branchId || userBranchId
      if (!branchId) {
        throw new Error('Không xác định được cơ sở của lớp học.')
      }
      if (!entry.student.id) {
        throw new Error('Không xác định được học sinh cần rút khỏi lớp.')
      }

      return leaveClass({
        enrollmentId: entry.enrollmentId,
        classId: entry.classId || classId,
        studentId: entry.student.id,
        branchId,
        reason: leaveReason,
      })
    },
    onSuccess: async () => {
      setLeaveReason('')
      setLeavingStudent(null)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['classes'] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId] }),
        queryClient.invalidateQueries({ queryKey: ['classes', classId, 'students'] }),
      ])
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const createSessionMutation = useMutation({
    mutationFn: () => {
      const branchId = item?.branchId || userBranchId
      if (!branchId) {
        throw new Error('Không xác định được cơ sở của lớp học.')
      }
      return createSession(classId, sessionForm, branchId)
    },
    onSuccess: async () => {
      setSessionForm(EMPTY_SESSION_FORM)
      await queryClient.invalidateQueries({ queryKey: ['classes', classId, 'sessions'] })
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const handleClassSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    if (
      !classForm.name.trim() ||
      !classForm.code.trim() ||
      !classForm.teacherId ||
      !classForm.subjectName.trim()
    ) {
      setFormError('Vui lòng nhập mã lớp, tên lớp, môn học và giáo viên.')
      return
    }
    updateMutation.mutate()
  }

  const handleClassFormChange = (field: keyof ClassFormValues, value: string) => {
    setClassFormDraft((current) => ({ ...(current ?? classForm), [field]: value }))
  }

  const handleSessionSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)
    if (!sessionForm.sessionDate || !sessionForm.startTime || !sessionForm.endTime) {
      setFormError('Vui lòng nhập ngày học, giờ bắt đầu và giờ kết thúc.')
      return
    }
    createSessionMutation.mutate()
  }

  const openLeaveDialog = (entry: ClassStudent) => {
    setLeavingStudent(entry)
    setLeaveReason('')
    setFormError(null)
  }

  const closeLeaveDialog = () => {
    if (leaveMutation.isPending) return
    setLeavingStudent(null)
    setLeaveReason('')
  }

  if (classQuery.isLoading) {
    return (
      <Stack alignItems="center" py={8}>
        <CircularProgress />
      </Stack>
    )
  }

  if (!item) {
    return <Alert severity="warning">Không tìm thấy lớp học.</Alert>
  }

  return (
    <Stack sx={s.page}>
      <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'flex-start', md: 'center' }} justifyContent="space-between" gap={2}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button startIcon={<ArrowBackRounded />} onClick={() => navigate({ to: '/branch/classes' })}>
            Lớp học
          </Button>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h4" fontWeight={900}>{item.name}</Typography>
              <Chip size="small" color={item.status === 'active' ? 'success' : 'default'} label={item.status === 'active' ? 'Đang học' : 'Đã đóng'} />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              {item.code || 'N/A'} · {item.subjectName} · {formatCurrency(item.tuitionFee)}
            </Typography>
          </Box>
        </Stack>
        {item.status === 'active' && (
          <Button color="warning" startIcon={<LockOutlined />} onClick={() => closeMutation.mutate()} disabled={closeMutation.isPending}>
            Đóng lớp
          </Button>
        )}
      </Stack>

      {formError && <Alert severity="error">{formError}</Alert>}

      <Box sx={s.metricGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Học sinh</Typography>
          <Typography variant="h5" fontWeight={900}>
            {numberFormatter.format(item.studentCount)}
            {item.maxStudents ? ` / ${numberFormatter.format(item.maxStudents)}` : ''}
          </Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Giáo viên</Typography>
          <Typography variant="h6" fontWeight={900}>{item.teacherName || item.teacherId || '-'}</Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Lịch học</Typography>
          <Typography variant="h6" fontWeight={900}>{item.schedule || '-'}</Typography>
        </Paper>
      </Box>

      <Paper elevation={0} sx={s.panel}>
        <Tabs value={tab} onChange={(_, value) => setTab(value)} variant="scrollable">
          <Tab label="Thông tin lớp" />
          <Tab label="Học sinh" />
          <Tab label="Buổi học" />
        </Tabs>
        <Divider sx={{ my: 2 }} />

        {tab === 0 && (
          <Box component="form" onSubmit={handleClassSubmit} sx={s.formGrid}>
            <TextField label="Mã lớp" value={classForm.code} onChange={(e) => handleClassFormChange('code', e.target.value)} required fullWidth />
            <TextField label="Tên lớp" value={classForm.name} onChange={(e) => handleClassFormChange('name', e.target.value)} required fullWidth />
            <TextField label="Môn học" value={classForm.subjectName} onChange={(e) => handleClassFormChange('subjectName', e.target.value)} required fullWidth />
            <TextField select label="Loại lớp" value={classForm.classType} onChange={(e) => handleClassFormChange('classType', e.target.value as ClassFormValues['classType'])} required fullWidth>
              <MenuItem value="ongoing">Lớp thường xuyên</MenuItem>
              <MenuItem value="course">Khóa học</MenuItem>
            </TextField>
            <TextField select label="Giáo viên" value={classForm.teacherId} onChange={(e) => handleClassFormChange('teacherId', e.target.value)} required fullWidth>
              {teachers.map((teacher) => (
                <MenuItem key={teacher.id} value={teacher.id}>{teacher.fullName}</MenuItem>
              ))}
            </TextField>
            <TextField label="Học phí" type="number" value={classForm.tuitionFee} onChange={(e) => handleClassFormChange('tuitionFee', e.target.value)} fullWidth />
            <TextField label="Sĩ số tối đa" type="number" value={classForm.maxStudents} onChange={(e) => handleClassFormChange('maxStudents', e.target.value)} fullWidth />
            <TextField label="Lịch học" value={classForm.schedule} onChange={(e) => handleClassFormChange('schedule', e.target.value)} fullWidth />
            <TextField label="Ngày bắt đầu" type="date" value={classForm.startDate} onChange={(e) => handleClassFormChange('startDate', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
            <TextField label="Ngày kết thúc" type="date" value={classForm.endDate} onChange={(e) => handleClassFormChange('endDate', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
            <Box sx={s.fullRow}>
              <Button type="submit" variant="contained" startIcon={<SaveOutlined />} disabled={updateMutation.isPending}>
                {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thông tin lớp'}
              </Button>
            </Box>
          </Box>
        )}

        {tab === 1 && (
          <Stack spacing={2.5}>
            <Box sx={s.formGrid}>
              <FormControl fullWidth>
                <InputLabel>Thêm học sinh</InputLabel>
                <Select value={studentId} label="Thêm học sinh" onChange={(e) => setStudentId(e.target.value)}>
                  {availableStudents.map((student) => (
                    <MenuItem key={student.id} value={student.id}>
                      {student.fullName} {student.userCode ? `· ${student.userCode}` : ''}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button variant="contained" startIcon={<GroupAddOutlined />} onClick={() => studentId && addStudentMutation.mutate()} disabled={!studentId || addStudentMutation.isPending}>
                Thêm vào lớp
              </Button>
            </Box>

            <Stack spacing={1.5}>
              {classStudentsQuery.isLoading ? (
                <CircularProgress size={24} />
              ) : classStudents.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Chưa có học sinh trong lớp.</Typography>
              ) : (
                classStudents.map((entry) => (
                  <Paper key={entry.enrollmentId} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" gap={1.5}>
                      <Box>
                        <Typography fontWeight={800}>{entry.student.fullName}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {entry.student.userCode || entry.student.email || '-'} · Vào lớp {formatDate(entry.enrolledAt)}
                        </Typography>
                      </Box>
                      <Button color="warning" onClick={() => openLeaveDialog(entry)} disabled={leaveMutation.isPending}>
                        Rút khỏi lớp
                      </Button>
                    </Stack>
                  </Paper>
                ))
              )}
            </Stack>
          </Stack>
        )}

        {tab === 2 && (
          <Stack spacing={2.5}>
            <Box component="form" onSubmit={handleSessionSubmit} sx={s.formGrid}>
              <TextField label="Ngày học" type="date" value={sessionForm.sessionDate} onChange={(e) => setSessionForm((v) => ({ ...v, sessionDate: e.target.value }))} InputLabelProps={{ shrink: true }} required fullWidth />
              <TextField label="Giờ bắt đầu" type="time" value={sessionForm.startTime} onChange={(e) => setSessionForm((v) => ({ ...v, startTime: e.target.value }))} InputLabelProps={{ shrink: true }} required fullWidth />
              <TextField label="Giờ kết thúc" type="time" value={sessionForm.endTime} onChange={(e) => setSessionForm((v) => ({ ...v, endTime: e.target.value }))} InputLabelProps={{ shrink: true }} required fullWidth />
              <TextField label="Chủ đề" value={sessionForm.topic} onChange={(e) => setSessionForm((v) => ({ ...v, topic: e.target.value }))} fullWidth />
              <Box sx={s.fullRow}>
                <Button type="submit" variant="contained" startIcon={<EventAvailableOutlined />} disabled={createSessionMutation.isPending}>
                  {createSessionMutation.isPending ? 'Đang tạo...' : 'Thêm buổi học'}
                </Button>
              </Box>
            </Box>

            <Stack spacing={1.5}>
              {sessionsQuery.isLoading ? (
                <CircularProgress size={24} />
              ) : sessions.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Chưa có buổi học nào.</Typography>
              ) : (
                sessions.map((session) => (
                  <Paper key={session.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                      <Box>
                        <Typography fontWeight={800}>
                          {formatDate(session.sessionDate)} · {session.startTime} - {session.endTime}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">{session.topic || 'Chưa có chủ đề'}</Typography>
                      </Box>
                      <Stack direction="row" spacing={1}>
                        <Chip size="small" label={session.status} />
                        <Chip size="small" color={session.attendanceStatus === 'submitted' ? 'success' : 'default'} label={session.attendanceStatus === 'submitted' ? 'Đã điểm danh' : 'Chưa điểm danh'} />
                      </Stack>
                    </Stack>
                  </Paper>
                ))
              )}
            </Stack>
          </Stack>
        )}
      </Paper>

      <Dialog open={Boolean(leavingStudent)} onClose={closeLeaveDialog} fullWidth maxWidth="sm" PaperProps={{ sx: s.dialogPaper }}>
        <AppDialogHeader
          icon={<PersonRemoveOutlined />}
          title="Xác nhận rút học sinh khỏi lớp"
          helper="Kiểm tra đúng học sinh trước khi xác nhận. Ghi chú lý do giúp lịch sử lớp rõ ràng hơn."
          chipLabel="Cần xác nhận"
          tone="warning"
          tooltip="Thao tác này chuyển học sinh khỏi danh sách đang học của lớp."
          onClose={closeLeaveDialog}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2}>
            <Alert severity="warning">
              Học sinh sẽ được chuyển khỏi danh sách đang học của lớp này.
            </Alert>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Học sinh
              </Typography>
              <Typography fontWeight={800}>
                {leavingStudent?.student.fullName ?? '-'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {leavingStudent?.student.userCode || leavingStudent?.student.email || '-'}
              </Typography>
            </Box>
            <TextField
              label="Lý do rút khỏi lớp"
              value={leaveReason}
              onChange={(event) => setLeaveReason(event.target.value)}
              multiline
              minRows={3}
              fullWidth
              autoFocus
              helperText="Ví dụ: chuyển lịch học, bảo lưu, đổi lớp hoặc lý do nội bộ khác."
            />
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={closeLeaveDialog} disabled={leaveMutation.isPending}>
            Hủy
          </Button>
          <Tooltip title="Xác nhận rút học sinh khỏi lớp này">
            <span>
              <Button
                color="warning"
                variant="contained"
                onClick={() => leavingStudent && leaveMutation.mutate(leavingStudent)}
                disabled={leaveMutation.isPending}
              >
                {leaveMutation.isPending ? 'Đang xử lý...' : 'Xác nhận rút'}
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
