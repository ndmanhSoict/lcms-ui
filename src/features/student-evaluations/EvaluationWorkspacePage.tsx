import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import HistoryEduOutlined from '@mui/icons-material/HistoryEduOutlined'
import PublishedWithChangesOutlined from '@mui/icons-material/PublishedWithChangesOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import { getClasses, getClassStudents } from '@/features/branch-classes/branch-classes.api'
import type { ClassItem, ClassStudent } from '@/features/branch-classes/types'
import {
  getTeacherClassOptions,
  getTeacherClassSessions,
  getTeacherClassStudents,
} from '@/features/teacher-teaching/teacher-teaching.api'
import type { ClassOption, SessionItem } from '@/features/branch-sessions/types'
import { ROLE } from '@/constants/role'
import { useAuthStore } from '@/stores/authStore'
import {
  createStudentEvaluation,
  getClassEvaluations,
} from './student-evaluations.api'
import type {
  EvaluationCriteria,
  EvaluationFormValues,
  EvaluationPeriodType,
  StudentEvaluation,
} from './types'

type ClassChoice = {
  id: string
  name: string
  code: string
  branchId: string
  teacherId: string
  teacherName?: string
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

function createCriteria(): EvaluationCriteria {
  return {
    id: `criteria_${Date.now()}`,
    label: '',
    score: '',
    maxScore: '10',
    comment: '',
  }
}

function emptyForm(classId = '', studentId = ''): EvaluationFormValues {
  return {
    studentId,
    classId,
    sessionId: '',
    periodType: 'monthly',
    periodLabel: '',
    month: currentMonth(),
    title: 'Phiếu đánh giá học sinh',
    content: '',
    strengths: '',
    improvements: '',
    recommendations: '',
    attitudeScore: '',
    studyScore: '',
    homeworkScore: '',
    criteria: [],
  }
}

function toClassChoice(item: ClassItem | ClassOption): ClassChoice {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    branchId: item.branchId,
    teacherId: item.teacherId,
    teacherName: item.teacherName,
  }
}

function formatDate(value: string) {
  if (!value) return 'Chưa công bố'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('vi-VN')
}

function periodLabel(type: EvaluationPeriodType) {
  if (type === 'session') return 'Theo buổi'
  if (type === 'course') return 'Theo khóa học'
  return 'Theo tháng'
}

function EvaluationList({ evaluations }: { evaluations: StudentEvaluation[] }) {
  if (!evaluations.length) {
    return (
      <Box sx={{ p: 3, border: '1px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center' }}>
        <Typography fontWeight={800}>Chưa có phiếu đánh giá cho lựa chọn này.</Typography>
      </Box>
    )
  }

  return (
    <Stack spacing={1.5}>
      {evaluations.map((item) => (
        <Paper key={item.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
            <Box minWidth={0}>
              <Typography fontWeight={950}>{item.title}</Typography>
              <Typography variant="body2" color="text.secondary">
                {item.student?.fullName || 'Học sinh'} · {item.periodLabel || periodLabel(item.periodType)}
              </Typography>
            </Box>
            <Chip
              size="small"
              color={item.status === 'published' ? 'success' : 'default'}
              label={item.status === 'published' ? `Đã gửi ${formatDate(item.publishedAt)}` : 'Bản nháp'}
            />
          </Stack>
          <Typography variant="body2" mt={1.25} sx={{ whiteSpace: 'pre-line' }}>
            {item.content}
          </Typography>
          {(item.strengths || item.improvements || item.recommendations) && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mt={1.5}>
              {item.strengths && <Chip size="small" label={`Điểm mạnh: ${item.strengths}`} />}
              {item.improvements && <Chip size="small" label={`Cần cải thiện: ${item.improvements}`} />}
              {item.recommendations && <Chip size="small" label={`Đề xuất: ${item.recommendations}`} />}
            </Stack>
          )}
        </Paper>
      ))}
    </Stack>
  )
}

export function EvaluationWorkspacePage() {
  const user = useAuthStore((state) => state.user)
  const isTeacher = user?.role === ROLE.TEACHER
  const queryClient = useQueryClient()
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [form, setForm] = useState<EvaluationFormValues>(() => emptyForm())

  const classesQuery = useQuery({
    queryKey: ['evaluations', 'classes', user?.role, user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (isTeacher) {
        const teacherClasses = await getTeacherClassOptions(user?.id ?? '')
        return teacherClasses.map(toClassChoice)
      }
      const result = await getClasses({ page: 1, limit: 100, status: 'active' })
      return result.data.map(toClassChoice)
    },
  })

  const classes = classesQuery.data ?? []
  const activeClassId = selectedClassId || classes[0]?.id || ''
  const activeClass = classes.find((item) => item.id === activeClassId)

  const studentsQuery = useQuery({
    queryKey: ['evaluations', activeClassId, 'students', isTeacher],
    enabled: Boolean(activeClassId),
    queryFn: async (): Promise<ClassStudent[]> => {
      if (isTeacher) return getTeacherClassStudents(activeClassId)
      const result = await getClassStudents(activeClassId, 1, 100)
      return result.data
    },
  })

  const students = studentsQuery.data ?? []
  const activeStudentId = selectedStudentId || students[0]?.student.id || ''
  const activeStudent = students.find((item) => item.student.id === activeStudentId)?.student

  const sessionsQuery = useQuery({
    queryKey: ['evaluations', activeClassId, 'sessions', isTeacher],
    enabled: Boolean(isTeacher && activeClass),
    queryFn: async (): Promise<SessionItem[]> => {
      if (!activeClass) return []
      const result = await getTeacherClassSessions({
        classOption: activeClass,
        page: 1,
        limit: 100,
      })
      return result.data
    },
  })

  const evaluationsQuery = useQuery({
    queryKey: ['evaluations', 'class', activeClassId, activeStudentId],
    enabled: Boolean(activeClassId),
    queryFn: () => getClassEvaluations({ classId: activeClassId, studentId: activeStudentId }),
  })

  const evaluations = evaluationsQuery.data ?? []
  const summary = useMemo(() => {
    const monthly = evaluations.filter((item) => item.periodType === 'monthly').length
    const course = evaluations.filter((item) => item.periodType === 'course').length
    const session = evaluations.filter((item) => item.periodType === 'session').length
    return { monthly, course, session }
  }, [evaluations])

  useEffect(() => {
    if (!activeClassId || !activeStudentId) return
    setForm((current) => ({
      ...emptyForm(activeClassId, activeStudentId),
      periodType: isTeacher ? current.periodType : current.periodType === 'session' ? 'monthly' : current.periodType,
    }))
  }, [activeClassId, activeStudentId, isTeacher])

  const createMutation = useMutation({
    mutationFn: () => createStudentEvaluation(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['evaluations'] })
      setForm((current) => ({
        ...emptyForm(activeClassId, activeStudentId),
        periodType: current.periodType,
        month: current.month,
      }))
    },
  })

  const updateCriteria = (id: string, patch: Partial<EvaluationCriteria>) => {
    setForm((current) => ({
      ...current,
      criteria: current.criteria.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const canSubmit = Boolean(
    form.classId &&
    form.studentId &&
    form.title.trim() &&
    form.content.trim() &&
    (form.periodType !== 'session' || form.sessionId),
  )
  const periodOptions: EvaluationPeriodType[] = isTeacher ? ['session', 'monthly', 'course'] : ['monthly', 'course']

  return (
    <Stack spacing={3}>
      <Paper elevation={0} sx={{ p: 3, borderRadius: 2, bgcolor: 'primary.main', color: 'common.white' }}>
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={{ width: 56, height: 56, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: 'rgba(255,255,255,0.16)' }}>
              <HistoryEduOutlined fontSize="large" />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.78)' }}>
                Phiếu đánh giá
              </Typography>
              <Typography variant="h4" fontWeight={950}>
                Tạo đánh giá cho học sinh
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.84)' }}>
                Phiếu được công bố sẽ tự gửi thông báo tới học sinh và phụ huynh.
              </Typography>
            </Box>
          </Stack>
          <Button
            variant="contained"
            color="inherit"
            startIcon={<PublishedWithChangesOutlined />}
            disabled={!canSubmit || createMutation.isPending}
            onClick={() => createMutation.mutate()}
            sx={{ color: 'primary.main', fontWeight: 900, alignSelf: { xs: 'stretch', md: 'center' } }}
          >
            Tạo và gửi thông báo
          </Button>
        </Stack>
      </Paper>

      {createMutation.isError && <Alert severity="error">Không tạo được phiếu đánh giá. Vui lòng kiểm tra dữ liệu.</Alert>}
      {createMutation.isSuccess && <Alert severity="success">Đã tạo phiếu đánh giá và gửi thông báo.</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '360px minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
        <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
          <Stack spacing={2}>
            {classesQuery.isLoading ? <LinearProgress /> : null}
            <TextField
              select
              SelectProps={{ native: true }}
              label="Lớp học"
              value={activeClassId}
              onChange={(event) => {
                setSelectedClassId(event.target.value)
                setSelectedStudentId('')
              }}
              fullWidth
            >
              {classes.map((item) => (
                <option key={item.id} value={item.id}>{item.name}</option>
              ))}
            </TextField>
            <TextField
              select
              SelectProps={{ native: true }}
              label="Học sinh"
              value={activeStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
              fullWidth
            >
              {students.map((item) => (
                <option key={item.student.id} value={item.student.id}>
                  {item.student.fullName}
                </option>
              ))}
            </TextField>
            {studentsQuery.isLoading && <LinearProgress />}
            <Divider />
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip icon={<FactCheckOutlined />} label={`Theo buổi: ${summary.session}`} />
              <Chip icon={<AssignmentTurnedInOutlined />} label={`Theo tháng: ${summary.monthly}`} />
              <Chip icon={<SchoolOutlined />} label={`Khóa học: ${summary.course}`} />
            </Stack>
          </Stack>
        </Paper>

        <Stack spacing={2}>
          <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={950}>
                Nội dung phiếu
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
                <TextField
                  select
                  SelectProps={{ native: true }}
                  label="Loại đánh giá"
                  value={form.periodType}
                  onChange={(event) => setForm((current) => ({
                    ...current,
                    periodType: event.target.value as EvaluationPeriodType,
                    sessionId: event.target.value === 'session' ? current.sessionId : '',
                  }))}
                >
                  {periodOptions.map((item) => (
                    <option key={item} value={item}>{periodLabel(item)}</option>
                  ))}
                </TextField>
                {form.periodType === 'session' && (
                  <TextField
                    select
                    SelectProps={{ native: true }}
                    label="Buổi học"
                    value={form.sessionId}
                    onChange={(event) => setForm((current) => ({ ...current, sessionId: event.target.value }))}
                  >
                    <option value="">Chọn buổi học</option>
                    {(sessionsQuery.data ?? []).map((item) => (
                      <option key={item.id} value={item.id}>
                        {formatDate(item.sessionDate)} {item.startTime ? `· ${item.startTime}` : ''}
                      </option>
                    ))}
                  </TextField>
                )}
                {form.periodType === 'monthly' && (
                  <TextField
                    type="month"
                    label="Tháng"
                    InputLabelProps={{ shrink: true }}
                    value={form.month}
                    onChange={(event) => setForm((current) => ({ ...current, month: event.target.value }))}
                  />
                )}
                <TextField
                  label="Nhãn kỳ đánh giá"
                  value={form.periodLabel}
                  onChange={(event) => setForm((current) => ({ ...current, periodLabel: event.target.value }))}
                  placeholder="Ví dụ: Tháng 05/2026, Khóa Toán nâng cao"
                />
                <TextField
                  label="Tiêu đề"
                  value={form.title}
                  onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                />
                <TextField
                  label="Nội dung đánh giá"
                  multiline
                  minRows={4}
                  value={form.content}
                  onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
                  sx={{ gridColumn: { xs: 'auto', md: '1 / -1' } }}
                />
                <TextField label="Điểm mạnh" value={form.strengths} onChange={(event) => setForm((current) => ({ ...current, strengths: event.target.value }))} />
                <TextField label="Cần cải thiện" value={form.improvements} onChange={(event) => setForm((current) => ({ ...current, improvements: event.target.value }))} />
                <TextField label="Đề xuất cho phụ huynh/học sinh" value={form.recommendations} onChange={(event) => setForm((current) => ({ ...current, recommendations: event.target.value }))} sx={{ gridColumn: { xs: 'auto', md: '1 / -1' } }} />
                <TextField type="number" label="Thái độ" value={form.attitudeScore} onChange={(event) => setForm((current) => ({ ...current, attitudeScore: event.target.value }))} />
                <TextField type="number" label="Học tập" value={form.studyScore} onChange={(event) => setForm((current) => ({ ...current, studyScore: event.target.value }))} />
                <TextField type="number" label="Bài tập" value={form.homeworkScore} onChange={(event) => setForm((current) => ({ ...current, homeworkScore: event.target.value }))} />
              </Box>

              <Divider />
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography fontWeight={950}>Tiêu chí đánh giá</Typography>
                <Button size="small" startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, criteria: [...current.criteria, createCriteria()] }))}>
                  Thêm tiêu chí
                </Button>
              </Stack>
              <Stack spacing={1}>
                {form.criteria.map((item) => (
                  <Box key={item.id} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.4fr) 90px 90px minmax(0, 1fr) auto' }, gap: 1 }}>
                    <TextField size="small" label="Tiêu chí" value={item.label} onChange={(event) => updateCriteria(item.id, { label: event.target.value })} />
                    <TextField size="small" type="number" label="Điểm" value={item.score} onChange={(event) => updateCriteria(item.id, { score: event.target.value })} />
                    <TextField size="small" type="number" label="Tối đa" value={item.maxScore} onChange={(event) => updateCriteria(item.id, { maxScore: event.target.value })} />
                    <TextField size="small" label="Ghi chú" value={item.comment} onChange={(event) => updateCriteria(item.id, { comment: event.target.value })} />
                    <IconButton onClick={() => setForm((current) => ({ ...current, criteria: current.criteria.filter((row) => row.id !== item.id) }))}>
                      <DeleteOutlineOutlined />
                    </IconButton>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Paper>

          <Paper elevation={0} sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Typography variant="h6" fontWeight={950} mb={2}>
              Phiếu đã tạo {activeStudent?.fullName ? `cho ${activeStudent.fullName}` : ''}
            </Typography>
            {evaluationsQuery.isLoading ? <LinearProgress /> : <EvaluationList evaluations={evaluations} />}
          </Paper>
        </Stack>
      </Box>
    </Stack>
  )
}
