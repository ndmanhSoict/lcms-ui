import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import CheckCircleOutlineOutlined from '@mui/icons-material/CheckCircleOutlineOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import NotesOutlined from '@mui/icons-material/NotesOutlined'
import PublishedWithChangesOutlined from '@mui/icons-material/PublishedWithChangesOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import TrendingUpOutlined from '@mui/icons-material/TrendingUpOutlined'
import { getTeacherClassOptions, getTeacherClassStudents } from '@/features/teacher-teaching/teacher-teaching.api'
import { useAuthStore } from '@/stores/authStore'
import {
  getClassGradeRecords,
  publishGradebookRecord,
  saveGradebookRecord,
} from './gradebook.api'
import { gradebookStyles as s } from './gradebook.styles'
import type {
  GradebookFormValues,
  GradebookRecord,
  HomeworkScore,
  MonthlyComment,
  SessionComment,
  TestScore,
} from './types'

const numberFormatter = new Intl.NumberFormat('vi-VN')
const percentFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

function formatPercent(value: number) {
  return `${percentFormatter.format(value || 0)}%`
}

function formatScore(value: number | null) {
  return value === null ? 'Chưa có' : numberFormatter.format(value)
}

function currentPeriod() {
  const now = new Date()
  return `Tháng ${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`
}

function toInputDateTime(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 16)
}

function createHomework(): HomeworkScore {
  return {
    id: `hw_${Date.now()}`,
    title: '',
    score: '',
    maxScore: '10',
    weight: '',
    dueDate: '',
    submittedAt: '',
    feedback: '',
  }
}

function createTest(): TestScore {
  return {
    id: `test_${Date.now()}`,
    title: '',
    score: '',
    totalScore: '10',
    weight: '',
    testDate: '',
    note: '',
  }
}

function createSessionComment(): SessionComment {
  return {
    id: `session_${Date.now()}`,
    sessionDate: new Date().toISOString().slice(0, 16),
    topic: '',
    attendanceStatus: '',
    attitudeScore: '',
    comment: '',
  }
}

function createMonthlyComment(): MonthlyComment {
  return {
    id: `month_${Date.now()}`,
    month: new Date().toISOString().slice(0, 7),
    comment: '',
    strengths: '',
    improvements: '',
  }
}

function emptyForm(studentId: string, classId: string, academicPeriod: string): GradebookFormValues {
  return {
    studentId,
    classId,
    academicPeriod,
    attendanceSummary: {
      totalSessions: 0,
      presentCount: 0,
      absentCount: 0,
      attendanceRate: 0,
      note: '',
    },
    homeworkScores: [],
    testScores: [],
    regularComment: '',
    teacherComment: '',
    courseComment: '',
    sessionComments: [],
    monthlyComments: [],
  }
}

function formFromRecord(
  studentId: string,
  classId: string,
  academicPeriod: string,
  record?: GradebookRecord,
): GradebookFormValues {
  if (!record) return emptyForm(studentId, classId, academicPeriod)
  return {
    studentId,
    classId,
    academicPeriod,
    attendanceSummary: record.attendanceSummary,
    homeworkScores: record.homeworkScores.map((item) => ({
      ...item,
      dueDate: toInputDateTime(item.dueDate),
      submittedAt: toInputDateTime(item.submittedAt),
    })),
    testScores: record.testScores.length ? record.testScores.map((item) => ({
      ...item,
      testDate: toInputDateTime(item.testDate),
    })) : record.examScores.map((item) => ({
      ...item,
      testDate: toInputDateTime(item.testDate),
    })),
    regularComment: record.regularComment,
    teacherComment: record.teacherComment,
    courseComment: record.courseComment,
    sessionComments: record.sessionComments.map((item) => ({
      ...item,
      sessionDate: toInputDateTime(item.sessionDate),
    })),
    monthlyComments: record.monthlyComments,
  }
}

export function TeacherGradebookPage() {
  const teacherId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [academicPeriod, setAcademicPeriod] = useState(currentPeriod)
  const [form, setForm] = useState<GradebookFormValues>(() => emptyForm('', '', currentPeriod()))

  const classesQuery = useQuery({
    queryKey: ['teacher', 'gradebook', 'classes', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })
  const classes = classesQuery.data ?? []
  const activeClassId = selectedClassId || classes[0]?.id || ''
  const activeClass = classes.find((item) => item.id === activeClassId)

  const studentsQuery = useQuery({
    queryKey: ['teacher', 'gradebook', activeClassId, 'students'],
    enabled: Boolean(activeClassId),
    queryFn: () => getTeacherClassStudents(activeClassId),
  })
  const students = studentsQuery.data ?? []
  const activeStudentId = selectedStudentId || students[0]?.student.id || ''
  const activeStudent = students.find((item) => item.student.id === activeStudentId)?.student

  const recordsQuery = useQuery({
    queryKey: ['gradebook', 'class', activeClassId, academicPeriod],
    enabled: Boolean(activeClassId),
    queryFn: () => getClassGradeRecords(activeClassId, academicPeriod),
  })
  const records = recordsQuery.data ?? []
  const activeRecord = records.find((item) => item.studentId === activeStudentId)

  useEffect(() => {
    if (!activeClassId || !activeStudentId) return
    setForm(formFromRecord(activeStudentId, activeClassId, academicPeriod, activeRecord))
  }, [activeClassId, activeRecord, activeStudentId, academicPeriod])

  const summary = useMemo(() => {
    const published = records.filter((item) => item.status === 'published').length
    const scoredRecords = records.filter((item) => item.finalScore !== null)
    const avgScore = scoredRecords.length
      ? Math.round((scoredRecords.reduce((sum, item) => sum + (item.finalScore ?? 0), 0) / scoredRecords.length) * 100) / 100
      : null
    const avgAttendance = records.length
      ? Math.round((records.reduce((sum, item) => sum + item.attendanceSummary.attendanceRate, 0) / records.length) * 10) / 10
      : 0
    return { published, avgScore, avgAttendance }
  }, [records])

  const saveMutation = useMutation({
    mutationFn: () => saveGradebookRecord(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['gradebook'] })
    },
  })

  const publishMutation = useMutation({
    mutationFn: () => publishGradebookRecord(activeRecord?.id ?? ''),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['gradebook'] })
    },
  })

  const updateAttendance = (key: keyof GradebookFormValues['attendanceSummary'], value: string) => {
    setForm((current) => ({
      ...current,
      attendanceSummary: {
        ...current.attendanceSummary,
        [key]: key === 'note' ? value : Number(value || 0),
      },
    }))
  }

  const updateHomework = (id: string, patch: Partial<HomeworkScore>) => {
    setForm((current) => ({
      ...current,
      homeworkScores: current.homeworkScores.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const updateTest = (id: string, patch: Partial<TestScore>) => {
    setForm((current) => ({
      ...current,
      testScores: current.testScores.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const updateSessionComment = (id: string, patch: Partial<SessionComment>) => {
    setForm((current) => ({
      ...current,
      sessionComments: current.sessionComments.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const updateMonthlyComment = (id: string, patch: Partial<MonthlyComment>) => {
    setForm((current) => ({
      ...current,
      monthlyComments: current.monthlyComments.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }))
  }

  const isBusy = saveMutation.isPending || publishMutation.isPending

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <MenuBookOutlined />
            </Box>
            <Box>
              <Typography variant="overline" fontWeight={900} sx={{ color: 'rgba(255,255,255,0.76)' }}>
                Học bạ điện tử
              </Typography>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Chấm học bạ lớp học
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Tổng hợp chuyên cần, điểm bài tập, điểm kiểm tra và các lớp nhận xét theo buổi, theo tháng, theo khóa cho từng học sinh.
              </Typography>
            </Box>
          </Stack>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            <Button
              variant="contained"
              color="inherit"
              startIcon={<AutoAwesomeOutlined />}
              sx={{ ...s.actionButton, color: '#1E293B' }}
              disabled={!activeStudentId || isBusy}
              onClick={() => saveMutation.mutate()}
            >
              Lưu học bạ
            </Button>
            <Button
              variant="outlined"
              startIcon={<PublishedWithChangesOutlined />}
              sx={{ ...s.actionButton, borderColor: 'rgba(255,255,255,0.42)', color: 'common.white' }}
              disabled={!activeRecord?.id || activeRecord.status === 'published' || isBusy}
              onClick={() => publishMutation.mutate()}
            >
              Công bố
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {[
          ['Học sinh', students.length, SchoolOutlined, '#4F8EF7'],
          ['Đã công bố', summary.published, CheckCircleOutlineOutlined, '#10B981'],
          ['Điểm TB', formatScore(summary.avgScore), GradeOutlined, '#F59E0B'],
          ['Chuyên cần TB', formatPercent(summary.avgAttendance), TrendingUpOutlined, '#7C3AED'],
        ].map(([label, value, Icon, color]) => (
          <Paper key={String(label)} elevation={0} sx={s.metricCard(String(color))}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={s.iconBox(String(color))}>
                <Icon />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={800}>
                  {label}
                </Typography>
                <Typography variant="h5" fontWeight={950}>
                  {String(value)}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        ))}
      </Box>

      {(saveMutation.isError || publishMutation.isError) && (
        <Alert severity="error">Thao tác học bạ chưa thành công. Vui lòng kiểm tra dữ liệu và thử lại.</Alert>
      )}
      {(saveMutation.isSuccess || publishMutation.isSuccess) && (
        <Alert severity="success">Học bạ đã được cập nhật.</Alert>
      )}

      <Box sx={s.workspace}>
        <Paper elevation={0} sx={s.stickyPanel}>
          <Stack spacing={2}>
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
              label="Kỳ học / tháng"
              value={academicPeriod}
              onChange={(event) => setAcademicPeriod(event.target.value)}
              fullWidth
            />
            <Divider />
            <Typography fontWeight={950}>Danh sách học sinh</Typography>
            {studentsQuery.isLoading || classesQuery.isLoading ? (
              <LinearProgress />
            ) : students.length === 0 ? (
              <Box sx={s.emptyState}>
                <Typography variant="body2" color="text.secondary">Lớp chưa có học sinh.</Typography>
              </Box>
            ) : (
              <Stack spacing={1}>
                {students.map((item) => {
                  const record = records.find((grade) => grade.studentId === item.student.id)
                  const active = item.student.id === activeStudentId
                  return (
                    <Box
                      key={item.student.id}
                      sx={s.studentItem(active, record?.status === 'published' ? '#10B981' : '#4F8EF7')}
                      onClick={() => setSelectedStudentId(item.student.id)}
                    >
                      <Stack direction="row" justifyContent="space-between" gap={1}>
                        <Box minWidth={0}>
                          <Typography fontWeight={950} noWrap>{item.student.fullName}</Typography>
                          <Typography variant="caption" color="text.secondary">{item.student.userCode || item.student.email}</Typography>
                        </Box>
                        <Chip
                          size="small"
                          color={record?.status === 'published' ? 'success' : 'default'}
                          label={record?.status === 'published' ? 'Đã công bố' : record ? 'Bản nháp' : 'Chưa có'}
                        />
                      </Stack>
                    </Box>
                  )
                })}
              </Stack>
            )}
          </Stack>
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          {!activeStudentId ? (
            <Box sx={s.emptyState}>
              <SchoolOutlined color="primary" />
              <Typography mt={1} fontWeight={950}>Chọn học sinh để bắt đầu chấm học bạ</Typography>
            </Box>
          ) : recordsQuery.isLoading ? (
            <Stack alignItems="center" py={8}><CircularProgress /></Stack>
          ) : (
            <Stack spacing={3}>
              <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={1.5}>
                <Box>
                  <Typography variant="h5" fontWeight={950}>{activeStudent?.fullName || 'Học sinh'}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {activeClass?.name || 'Lớp học'} · {academicPeriod}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <Chip icon={<FactCheckOutlined />} label={`Chuyên cần ${formatPercent(form.attendanceSummary.attendanceRate)}`} color="primary" />
                  <Chip icon={<GradeOutlined />} label={`Điểm hiện tại ${formatScore(activeRecord?.finalScore ?? null)}`} color="warning" />
                </Stack>
              </Stack>

              <Divider />

              <Box>
                <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                  <FactCheckOutlined color="primary" />
                  <Typography variant="h6" fontWeight={950}>Điểm danh</Typography>
                </Stack>
                <Box sx={s.formGrid}>
                  <TextField label="Số buổi" type="number" value={form.attendanceSummary.totalSessions} onChange={(event) => updateAttendance('totalSessions', event.target.value)} />
                  <TextField label="Có mặt" type="number" value={form.attendanceSummary.presentCount} onChange={(event) => updateAttendance('presentCount', event.target.value)} />
                  <TextField label="Vắng" type="number" value={form.attendanceSummary.absentCount} onChange={(event) => updateAttendance('absentCount', event.target.value)} />
                  <TextField label="Tỉ lệ chuyên cần (%)" type="number" value={form.attendanceSummary.attendanceRate} onChange={(event) => updateAttendance('attendanceRate', event.target.value)} />
                  <TextField sx={s.fullRow} label="Ghi chú chuyên cần" value={form.attendanceSummary.note} onChange={(event) => updateAttendance('note', event.target.value)} />
                </Box>
              </Box>

              <Divider />

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <NotesOutlined color="primary" />
                    <Typography variant="h6" fontWeight={950}>Điểm bài tập về nhà</Typography>
                  </Stack>
                  <Button size="small" startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, homeworkScores: [...current.homeworkScores, createHomework()] }))}>
                    Thêm điểm
                  </Button>
                </Stack>
                <Stack spacing={1}>
                  {form.homeworkScores.map((item) => (
                    <Box key={item.id} sx={s.scoreGrid}>
                      <TextField size="small" label="Tên bài tập" value={item.title} onChange={(event) => updateHomework(item.id, { title: event.target.value })} />
                      <TextField size="small" label="Điểm" type="number" value={item.score} onChange={(event) => updateHomework(item.id, { score: event.target.value })} />
                      <TextField size="small" label="Tối đa" type="number" value={item.maxScore} onChange={(event) => updateHomework(item.id, { maxScore: event.target.value })} />
                      <TextField size="small" label="Hệ số" type="number" value={item.weight} onChange={(event) => updateHomework(item.id, { weight: event.target.value })} />
                      <IconButton onClick={() => setForm((current) => ({ ...current, homeworkScores: current.homeworkScores.filter((row) => row.id !== item.id) }))}>
                        <DeleteOutlineOutlined />
                      </IconButton>
                    </Box>
                  ))}
                  {!form.homeworkScores.length && <Alert severity="info">Khi lưu học bạ, hệ thống sẽ tự đồng bộ các bài tập đã chấm nếu bạn chưa nhập thủ công.</Alert>}
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <GradeOutlined color="primary" />
                    <Typography variant="h6" fontWeight={950}>Điểm kiểm tra</Typography>
                  </Stack>
                  <Button size="small" startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, testScores: [...current.testScores, createTest()] }))}>
                    Thêm bài kiểm tra
                  </Button>
                </Stack>
                <Stack spacing={1}>
                  {form.testScores.map((item) => (
                    <Box key={item.id} sx={s.scoreGrid}>
                      <TextField size="small" label="Tên bài kiểm tra" value={item.title} onChange={(event) => updateTest(item.id, { title: event.target.value })} />
                      <TextField size="small" label="Điểm" type="number" value={item.score} onChange={(event) => updateTest(item.id, { score: event.target.value })} />
                      <TextField size="small" label="Tối đa" type="number" value={item.totalScore} onChange={(event) => updateTest(item.id, { totalScore: event.target.value })} />
                      <TextField size="small" label="Hệ số" type="number" value={item.weight} onChange={(event) => updateTest(item.id, { weight: event.target.value })} />
                      <IconButton onClick={() => setForm((current) => ({ ...current, testScores: current.testScores.filter((row) => row.id !== item.id) }))}>
                        <DeleteOutlineOutlined />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Typography variant="h6" fontWeight={950}>Nhận xét thường xuyên theo buổi</Typography>
                  <Button size="small" startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, sessionComments: [...current.sessionComments, createSessionComment()] }))}>
                    Thêm nhận xét buổi
                  </Button>
                </Stack>
                <Stack spacing={1}>
                  {form.sessionComments.map((item) => (
                    <Box key={item.id} sx={s.commentGrid}>
                      <TextField size="small" type="datetime-local" label="Ngày học" InputLabelProps={{ shrink: true }} value={item.sessionDate} onChange={(event) => updateSessionComment(item.id, { sessionDate: event.target.value })} />
                      <TextField size="small" label="Nhận xét" value={item.comment} onChange={(event) => updateSessionComment(item.id, { comment: event.target.value })} />
                      <TextField size="small" label="Thái độ" type="number" value={item.attitudeScore} onChange={(event) => updateSessionComment(item.id, { attitudeScore: event.target.value })} />
                      <IconButton onClick={() => setForm((current) => ({ ...current, sessionComments: current.sessionComments.filter((row) => row.id !== item.id) }))}>
                        <DeleteOutlineOutlined />
                      </IconButton>
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Divider />

              <Box>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                  <Typography variant="h6" fontWeight={950}>Nhận xét tháng</Typography>
                  <Button size="small" startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, monthlyComments: [...current.monthlyComments, createMonthlyComment()] }))}>
                    Thêm tháng
                  </Button>
                </Stack>
                <Stack spacing={1.5}>
                  {form.monthlyComments.map((item) => (
                    <Paper key={item.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
                      <Box sx={s.formGrid}>
                        <TextField type="month" label="Tháng" InputLabelProps={{ shrink: true }} value={item.month} onChange={(event) => updateMonthlyComment(item.id, { month: event.target.value })} />
                        <TextField label="Nhận xét tháng" value={item.comment} onChange={(event) => updateMonthlyComment(item.id, { comment: event.target.value })} />
                        <TextField label="Điểm mạnh" value={item.strengths} onChange={(event) => updateMonthlyComment(item.id, { strengths: event.target.value })} />
                        <TextField label="Cần cải thiện" value={item.improvements} onChange={(event) => updateMonthlyComment(item.id, { improvements: event.target.value })} />
                      </Box>
                    </Paper>
                  ))}
                </Stack>
              </Box>

              <Divider />

              <Box sx={s.formGrid}>
                <TextField sx={s.fullRow} label="Nhận xét thường xuyên tổng hợp" multiline minRows={3} value={form.regularComment} onChange={(event) => setForm((current) => ({ ...current, regularComment: event.target.value }))} />
                <TextField label="Nhận xét kỳ học" multiline minRows={4} value={form.teacherComment} onChange={(event) => setForm((current) => ({ ...current, teacherComment: event.target.value }))} />
                <TextField label="Nhận xét khóa học" multiline minRows={4} value={form.courseComment} onChange={(event) => setForm((current) => ({ ...current, courseComment: event.target.value }))} />
              </Box>
            </Stack>
          )}
        </Paper>
      </Box>
    </Stack>
  )
}
