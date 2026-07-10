import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import AttachFileOutlined from '@mui/icons-material/AttachFileOutlined'
import DeleteOutlineOutlined from '@mui/icons-material/DeleteOutlineOutlined'
import DoneAllOutlined from '@mui/icons-material/DoneAllOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import {
  AppDialogActions,
  AppDialogHeader,
  appDialogPaperSx,
  dialogContentSx,
} from '@/components/dialog'
import { DocumentAttachment } from '@/components/documents'
import { MathText } from '@/components/math'
import { getTeacherClassOptions } from '@/features/teacher-teaching/teacher-teaching.api'
import { teacherTeachingStyles as s } from '@/features/teacher-teaching/teacher-teaching.styles'
import { useAuthStore } from '@/stores/authStore'
import {
  createAssignment,
  getAssignmentSubmissions,
  getClassAssignments,
  gradeSubmission,
  releaseAssignmentAnswers,
  resolveAttachmentUrl,
} from './assignments.api'
import { FileUploadPreviewGrid } from './FileUploadPreviewGrid'
import type {
  AssignmentFormValues,
  AssignmentItem,
  AssignmentQuestion,
  AssignmentSubmission,
} from './types'

const EMPTY_FORM: AssignmentFormValues = {
  classId: '',
  title: '',
  description: '',
  dueDate: '',
  maxScore: '10',
  autoGrade: false,
  questions: [],
  files: [],
}
const EMPTY_ASSIGNMENTS: AssignmentItem[] = []
const SCIENCE_SYMBOL_GROUPS = [
  {
    label: 'Toán',
    symbols: [
      { label: 'x²', insert: '\\(x^2\\)' },
      { label: 'x₁', insert: '\\(x_1\\)' },
      { label: 'a/b', insert: '\\(\\frac{a}{b}\\)' },
      { label: '√x', insert: '\\(\\sqrt{x}\\)' },
      { label: '∑', insert: '\\(\\sum_{i=1}^{n}\\)' },
      { label: '∫', insert: '\\(\\int_a^b f(x)\\,dx\\)' },
      { label: '∞', insert: '\\(\\infty\\)' },
      { label: '≤', insert: '\\(\\le\\)' },
      { label: '≥', insert: '\\(\\ge\\)' },
      { label: '≠', insert: '\\(\\ne\\)' },
    ],
  },
  {
    label: 'Lí',
    symbols: [
      { label: 'α', insert: '\\(\\alpha\\)' },
      { label: 'β', insert: '\\(\\beta\\)' },
      { label: 'γ', insert: '\\(\\gamma\\)' },
      { label: 'λ', insert: '\\(\\lambda\\)' },
      { label: 'μ', insert: '\\(\\mu\\)' },
      { label: 'Ω', insert: '\\(\\Omega\\)' },
      { label: 'Δ', insert: '\\(\\Delta\\)' },
      { label: 'v⃗', insert: '\\(\\vec{v}\\)' },
      { label: 'F⃗', insert: '\\(\\vec{F}\\)' },
      { label: '°C', insert: '\\(^\\circ C\\)' },
    ],
  },
  {
    label: 'Hóa',
    symbols: [
      { label: 'H₂O', insert: '\\(H_2O\\)' },
      { label: 'CO₂', insert: '\\(CO_2\\)' },
      { label: 'O₂', insert: '\\(O_2\\)' },
      { label: 'H₂SO₄', insert: '\\(H_2SO_4\\)' },
      { label: 'Na⁺', insert: '\\(Na^+\\)' },
      { label: 'Cl⁻', insert: '\\(Cl^-\\)' },
      { label: 'e⁻', insert: '\\(e^-\\)' },
      { label: '→', insert: '\\(\\rightarrow\\)' },
      { label: '⇌', insert: '\\(\\rightleftharpoons\\)' },
      { label: 'ΔH', insert: '\\(\\Delta H\\)' },
    ],
  },
]

type ActiveSymbolTarget =
  | { kind: 'prompt'; questionIndex: number }
  | { kind: 'option'; questionIndex: number; optionId: string }

function formatDate(value?: string) {
  if (!value) return 'Không giới hạn'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value)
  )
}

function createBlankQuestion(): AssignmentQuestion {
  const seed = Date.now()
  return {
    id: `q_${seed}`,
    prompt: '',
    type: 'single_choice',
    points: 1,
    options: [
      { id: `q_${seed}_a`, text: '', isCorrect: true },
      { id: `q_${seed}_b`, text: '', isCorrect: false },
    ],
  }
}

function statusLabel(submission: AssignmentSubmission) {
  if (submission.status === 'graded')
    return `Đã chấm${submission.score != null ? `: ${submission.score}` : ''}`
  return submission.isLate ? 'Nộp muộn' : 'Chờ chấm'
}

function appendSymbol(value: string, symbol: string) {
  return `${value}${symbol}`
}

function getAutoGradeError(form: AssignmentFormValues) {
  if (!form.autoGrade) return ''
  if (!form.dueDate) return 'Cần đặt hạn nộp để hệ thống biết thời điểm công bố điểm.'
  if (!form.maxScore || Number(form.maxScore) <= 0) return 'Điểm tối đa phải lớn hơn 0.'
  if (form.questions.length === 0) return 'Cần có ít nhất một câu hỏi.'

  for (let index = 0; index < form.questions.length; index += 1) {
    const question = form.questions[index]
    if (question.type === 'short_text') {
      return `Câu ${index + 1} là câu trả lời ngắn nên chưa thể chấm tự động.`
    }
    if (!question.points || question.points <= 0) {
      return `Câu ${index + 1} cần có số điểm lớn hơn 0.`
    }
    const correctCount = question.options.filter((option) => option.isCorrect).length
    if (question.type === 'single_choice' && correctCount !== 1) {
      return `Câu ${index + 1} cần đúng một đáp án đúng.`
    }
    if (question.type === 'multiple_choice' && correctCount === 0) {
      return `Câu ${index + 1} cần ít nhất một đáp án đúng.`
    }
  }

  return ''
}

function ScienceSymbolPalette({
  disabled,
  onInsert,
}: {
  disabled: boolean
  onInsert: (symbol: string) => void
}) {
  return (
    <Stack spacing={0.75}>
      {SCIENCE_SYMBOL_GROUPS.map((group) => (
        <Stack
          key={group.label}
          direction="row"
          spacing={0.75}
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
        >
          <Typography variant="caption" color="text.secondary" fontWeight={900} sx={{ width: 36 }}>
            {group.label}
          </Typography>
          {group.symbols.map((symbol) => (
            <Button
              key={`${group.label}-${symbol.label}`}
              size="small"
              variant="outlined"
              disabled={disabled}
              onClick={() => onInsert(symbol.insert)}
              sx={{ minWidth: 34, px: 0.75, fontWeight: 900 }}
            >
              {symbol.label}
            </Button>
          ))}
        </Stack>
      ))}
    </Stack>
  )
}

export function TeacherAssignmentsPage() {
  const teacherId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentItem | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<AssignmentFormValues>(EMPTY_FORM)
  const [symbolPanelOpen, setSymbolPanelOpen] = useState(false)
  const [activeSymbolTarget, setActiveSymbolTarget] = useState<ActiveSymbolTarget | null>(null)
  const [gradeTarget, setGradeTarget] = useState<AssignmentSubmission | null>(null)
  const [viewTarget, setViewTarget] = useState<AssignmentSubmission | null>(null)
  const [score, setScore] = useState('')
  const [feedback, setFeedback] = useState('')
  const [feedbackImages, setFeedbackImages] = useState<File[]>([])
  const [releaseTarget, setReleaseTarget] = useState<AssignmentItem | null>(null)

  const classesQuery = useQuery({
    queryKey: ['teacher', 'class-options', teacherId],
    enabled: Boolean(teacherId),
    queryFn: () => getTeacherClassOptions(teacherId ?? ''),
  })
  const classes = classesQuery.data ?? []
  const activeClassId = selectedClassId || classes[0]?.id || ''
  const activeClass = classes.find((item) => item.id === activeClassId)

  const assignmentsQuery = useQuery({
    queryKey: ['assignments', 'teacher', activeClassId],
    enabled: Boolean(activeClassId),
    queryFn: () =>
      getClassAssignments(activeClassId, activeClass?.name, { includeAllStatuses: true }),
  })

  const submissionsQuery = useQuery({
    queryKey: ['assignments', selectedAssignment?.id, 'submissions'],
    enabled: Boolean(selectedAssignment?.id),
    queryFn: () => getAssignmentSubmissions(selectedAssignment?.id ?? ''),
  })

  const assignments = assignmentsQuery.data ?? EMPTY_ASSIGNMENTS
  const autoGradeError = getAutoGradeError(form)
  const summary = useMemo(
    () => ({
      total: assignments.length,
      submissions: assignments.reduce((sum, item) => sum + item.submissionCount, 0),
      graded: assignments.reduce((sum, item) => sum + item.gradedCount, 0),
      questions: assignments.reduce((sum, item) => sum + item.questions.length, 0),
    }),
    [assignments]
  )

  const createMutation = useMutation({
    mutationFn: () => createAssignment(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['assignments'] })
      setFormOpen(false)
      setForm({ ...EMPTY_FORM, classId: activeClassId })
    },
  })

  const gradeMutation = useMutation({
    mutationFn: () => {
      if (!gradeTarget) throw new Error('Chưa chọn bài nộp.')
      return gradeSubmission({
        submissionId: gradeTarget.id,
        score: Number(score),
        feedback,
        feedbackImages,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['assignments'] })
      setGradeTarget(null)
      setScore('')
      setFeedback('')
      setFeedbackImages([])
    },
  })

  const releaseAnswersMutation = useMutation({
    mutationFn: () => {
      if (!releaseTarget) throw new Error('Chưa chọn bài tập.')
      return releaseAssignmentAnswers(releaseTarget.id)
    },
    onSuccess: async () => {
      const releasedId = releaseTarget?.id
      await queryClient.invalidateQueries({ queryKey: ['assignments'] })
      setSelectedAssignment((current) =>
        current && current.id === releasedId
          ? { ...current, answersReleased: true, answersReleasedAt: new Date().toISOString() }
          : current
      )
      setReleaseTarget(null)
    },
  })

  const updateQuestion = (index: number, patch: Partial<AssignmentQuestion>) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...patch } : question
      ),
    }))
  }

  const openGradeDialog = (submission: AssignmentSubmission) => {
    setViewTarget(null)
    setGradeTarget(submission)
    setScore(submission.score?.toString() ?? '')
    setFeedback(submission.feedback)
    setFeedbackImages([])
  }

  const getAnswerDisplay = (question: AssignmentQuestion, submission: AssignmentSubmission) => {
    const answer = submission.answers.find((item) => item.questionId === question.id)
    if (!answer) return { text: 'Học sinh chưa trả lời câu này.', answer: null, isCorrect: null }

    const values = Array.isArray(answer.value) ? answer.value : [answer.value]
    const labels = values.map((value) => {
      const option = question.options.find((item) => item.id === value)
      return option?.text || value
    })

    const correctOptionIds = question.options
      .filter((option) => option.isCorrect)
      .map((option) => option.id)
    const inferredCorrectness =
      correctOptionIds.length > 0
        ? values.length === correctOptionIds.length &&
          values.every((value) => correctOptionIds.includes(value))
        : null

    return {
      text: labels.filter(Boolean).join(', ') || 'Không có nội dung trả lời.',
      answer,
      isCorrect: answer.isCorrect ?? inferredCorrectness,
    }
  }

  const addOption = (questionIndex: number) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: [
                ...question.options,
                { id: `${question.id}_${question.options.length + 1}`, text: '' },
              ],
            }
          : question
      ),
    }))
  }

  const setCorrectOption = (questionIndex: number, optionId: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, index) => {
        if (index !== questionIndex) return question
        return {
          ...question,
          options: question.options.map((option) => ({
            ...option,
            isCorrect:
              question.type === 'single_choice'
                ? option.id === optionId
                : option.id === optionId
                  ? checked
                  : option.isCorrect,
          })),
        }
      }),
    }))
  }

  const getActiveSymbolTargetLabel = () => {
    if (!activeSymbolTarget) return 'Chưa chọn ô soạn thảo'
    if (activeSymbolTarget.kind === 'prompt') return `Câu ${activeSymbolTarget.questionIndex + 1}`
    const question = form.questions[activeSymbolTarget.questionIndex]
    const optionIndex =
      question?.options.findIndex((option) => option.id === activeSymbolTarget.optionId) ?? -1
    return `Câu ${activeSymbolTarget.questionIndex + 1} - Đáp án ${optionIndex + 1}`
  }

  const insertSymbolToActiveTarget = (symbol: string) => {
    if (!activeSymbolTarget) return

    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) => {
        if (questionIndex !== activeSymbolTarget.questionIndex) return question

        if (activeSymbolTarget.kind === 'prompt') {
          return { ...question, prompt: appendSymbol(question.prompt, symbol) }
        }

        return {
          ...question,
          options: question.options.map((option) =>
            option.id === activeSymbolTarget.optionId
              ? { ...option, text: appendSymbol(option.text, symbol) }
              : option
          ),
        }
      }),
    }))
  }

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, classId: activeClassId })
    setActiveSymbolTarget(null)
    setSymbolPanelOpen(false)
    setFormOpen(true)
  }

  return (
    <Stack sx={s.page}>
      <Paper elevation={0} sx={s.hero('#7C3AED')}>
        <Box sx={s.heroContent}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Box sx={s.heroIcon}>
              <AssignmentOutlined />
            </Box>
            <Box>
              <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
                Bài tập về nhà
              </Typography>
              <Typography variant="body2" sx={s.heroText}>
                Tạo bài tập dạng câu hỏi trực tuyến hoặc đính kèm file, theo dõi bài nộp và chấm
                điểm.
              </Typography>
            </Box>
          </Stack>
          <Button
            startIcon={<AddRounded />}
            sx={s.primaryAction}
            onClick={openCreate}
            disabled={!activeClassId}
          >
            Tạo bài tập
          </Button>
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {[
          ['Bài tập', summary.total, AssignmentOutlined, '#7C3AED'],
          ['Bài đã nộp', summary.submissions, AttachFileOutlined, '#4F8EF7'],
          ['Đã chấm', summary.graded, DoneAllOutlined, '#10B981'],
          ['Câu hỏi', summary.questions, QuizOutlined, '#F59E0B'],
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
                  {value}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        ))}
      </Box>

      <Box sx={s.detailGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            gap={1.5}
            justifyContent="space-between"
            mb={2}
          >
            <FormControl size="small" sx={{ minWidth: 240 }}>
              <InputLabel>Lớp học</InputLabel>
              <Select
                value={activeClassId}
                label="Lớp học"
                onChange={(event) => setSelectedClassId(event.target.value)}
              >
                {classes.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {assignmentsQuery.isLoading ? (
            <CircularProgress />
          ) : assignments.length === 0 ? (
            <Box sx={s.emptyState}>
              <Typography fontWeight={900}>Chưa có bài tập</Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {assignments.map((assignment) => (
                <Paper
                  key={assignment.id}
                  variant="outlined"
                  sx={{ ...s.listItem, cursor: 'pointer' }}
                  onClick={() => setSelectedAssignment(assignment)}
                >
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    gap={1}
                    justifyContent="space-between"
                  >
                    <Box>
                      <Typography fontWeight={950}>{assignment.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Hạn nộp: {formatDate(assignment.dueDate)}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      {assignment.autoGrade && (
                        <Chip size="small" color="success" label="Chấm tự động" />
                      )}
                      {assignment.answersReleased && (
                        <Chip size="small" color="info" label="Đã mở đáp án" />
                      )}
                      <Chip size="small" label={`${assignment.questions.length} câu hỏi`} />
                      <Chip
                        size="small"
                        color="primary"
                        label={`${assignment.submissionCount} bài nộp`}
                      />
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </Paper>

        <Paper elevation={0} sx={s.panel}>
          {!selectedAssignment ? (
            <Box sx={s.emptyState}>
              <Typography fontWeight={900}>Chọn bài tập để xem bài nộp</Typography>
            </Box>
          ) : (
            <Stack spacing={2}>
              <Box>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  gap={1.5}
                >
                  <Box>
                    <Typography variant="h6" fontWeight={950}>
                      {selectedAssignment.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedAssignment.description || 'Không có mô tả'}
                    </Typography>
                  </Box>
                  {selectedAssignment.answersReleased ? (
                    <Chip color="success" label="Đáp án đã mở" />
                  ) : (
                    <Tooltip title="Sau khi mở, học sinh xem được đáp án và không thể làm lại bài">
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={<LockOpenOutlined />}
                        onClick={() => setReleaseTarget(selectedAssignment)}
                      >
                        Mở đáp án
                      </Button>
                    </Tooltip>
                  )}
                </Stack>
                {selectedAssignment.attachmentUrls.length > 0 && (
                  <Stack direction="row" spacing={1} mt={1.5} flexWrap="wrap" useFlexGap>
                    {selectedAssignment.attachmentUrls.map((url, index) => (
                      <DocumentAttachment
                        key={url}
                        document={{ name: `Đề bài ${index + 1}`, url: resolveAttachmentUrl(url) }}
                        label={`Đề bài ${index + 1}`}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
              <Divider />
              {submissionsQuery.isLoading ? (
                <CircularProgress size={24} />
              ) : (submissionsQuery.data ?? []).length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Chưa có học sinh nộp bài.
                </Typography>
              ) : (
                (submissionsQuery.data ?? []).map((submission) => (
                  <Paper key={submission.id} variant="outlined" sx={s.listItem}>
                    <Stack spacing={1}>
                      <Stack direction="row" justifyContent="space-between" gap={1}>
                        <Box>
                          <Typography fontWeight={950}>
                            {submission.studentName || 'Học sinh'}{' '}
                            {submission.studentCode && `(${submission.studentCode})`}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {submission.submittedAt
                              ? formatDate(submission.submittedAt)
                              : 'Chưa rõ thời gian'}
                          </Typography>
                        </Box>
                        <Chip
                          size="small"
                          label={statusLabel(submission)}
                          color={submission.status === 'graded' ? 'success' : 'warning'}
                        />
                      </Stack>
                      {submission.contentText && (
                        <Typography variant="body2">{submission.contentText}</Typography>
                      )}
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {submission.attachmentUrls.map((url, index) => (
                          <DocumentAttachment
                            key={url}
                            document={{
                              name: `File bài làm ${index + 1}`,
                              url: resolveAttachmentUrl(url),
                            }}
                            label={`File bài làm ${index + 1}`}
                          />
                        ))}
                      </Stack>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<VisibilityOutlined />}
                          onClick={() => setViewTarget(submission)}
                        >
                          Xem bài làm
                        </Button>
                        {submission.status !== 'graded' && (
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<GradeOutlined />}
                            onClick={() => openGradeDialog(submission)}
                          >
                            Chấm điểm
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  </Paper>
                ))
              )}
            </Stack>
          )}
        </Paper>
      </Box>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<AssignmentOutlined />}
          title="Tạo bài tập"
          helper="Soạn nội dung, thêm câu hỏi trực tuyến hoặc đính kèm tài liệu để học sinh làm bài ngay trên hệ thống."
          chipLabel="Bài mới"
          tooltip="Có thể dùng bảng ký tự Toán - Lí - Hóa khi nhập câu hỏi và đáp án."
          onClose={() => setFormOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            <FormControl fullWidth>
              <InputLabel>Lớp học</InputLabel>
              <Select
                value={form.classId}
                label="Lớp học"
                onChange={(event) =>
                  setForm((current) => ({ ...current, classId: event.target.value }))
                }
              >
                {classes.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Tiêu đề"
              value={form.title}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              helperText="Tên bài tập nên ngắn, rõ mục tiêu hoặc chương/bài."
            />
            <TextField
              label="Mô tả"
              multiline
              minRows={3}
              value={form.description}
              onChange={(event) =>
                setForm((current) => ({ ...current, description: event.target.value }))
              }
              helperText="Mô tả yêu cầu làm bài, định dạng nộp hoặc lưu ý cho học sinh."
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Hạn nộp"
                InputLabelProps={{ shrink: true }}
                value={form.dueDate}
                onChange={(event) =>
                  setForm((current) => ({ ...current, dueDate: event.target.value }))
                }
                helperText="Để trống nếu bài không giới hạn hạn nộp."
              />
              <TextField
                label="Điểm tối đa"
                type="number"
                value={form.maxScore}
                onChange={(event) =>
                  setForm((current) => ({ ...current, maxScore: event.target.value }))
                }
                helperText="Điểm dùng khi tổng hợp kết quả bài nộp."
              />
            </Stack>

            <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={form.autoGrade}
                    onChange={(event) =>
                      setForm((current) => ({ ...current, autoGrade: event.target.checked }))
                    }
                  />
                }
                label="Chấm bài tự động theo đáp án đúng"
              />
              <Typography variant="body2" color="text.secondary">
                Hệ thống chấm ngay khi học sinh nộp. Điểm chỉ được công bố sau hạn nộp để tránh lộ
                đáp án cho các học sinh khác.
              </Typography>
              {form.autoGrade && (
                <Alert severity={autoGradeError ? 'warning' : 'success'} sx={{ mt: 1.5 }}>
                  {autoGradeError ||
                    'Đã đủ điều kiện chấm tự động. Điểm được quy đổi theo trọng số từng câu.'}
                </Alert>
              )}
            </Paper>

            <Tooltip title="Đính kèm đề bài, phiếu bài tập hoặc tài liệu tham khảo">
              <Button component="label" startIcon={<AttachFileOutlined />} variant="outlined">
                Đính kèm ảnh/PDF/Word
                <Box
                  component="input"
                  type="file"
                  multiple
                  accept="image/*,application/pdf,.doc,.docx"
                  sx={{ display: 'none' }}
                  onChange={(event) => {
                    const selectedFiles = Array.from(event.target.files ?? [])
                    setForm((current) => ({
                      ...current,
                      files: [...current.files, ...selectedFiles],
                    }))
                    event.currentTarget.value = ''
                  }}
                />
              </Button>
            </Tooltip>
            <FileUploadPreviewGrid
              files={form.files}
              onRemove={(index) =>
                setForm((current) => ({
                  ...current,
                  files: current.files.filter((_, fileIndex) => fileIndex !== index),
                }))
              }
            />

            <Tooltip title="Thêm câu hỏi trắc nghiệm hoặc trả lời ngắn">
              <Button
                startIcon={<AddRounded />}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    questions: [...current.questions, createBlankQuestion()],
                  }))
                }
              >
                Thêm câu hỏi
              </Button>
            </Tooltip>

            <Paper
              variant="outlined"
              sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}
            >
              <Stack spacing={1.25}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  gap={1}
                  alignItems={{ xs: 'stretch', sm: 'center' }}
                  justifyContent="space-between"
                >
                  <Box>
                    <Typography variant="subtitle2" fontWeight={950}>
                      Bảng ký tự Toán - Lí - Hóa
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={750}>
                      Vị trí chèn: {getActiveSymbolTargetLabel()}
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => setSymbolPanelOpen((value) => !value)}
                  >
                    {symbolPanelOpen ? 'Ẩn bảng' : 'Hiện bảng'}
                  </Button>
                </Stack>
                {symbolPanelOpen && (
                  <ScienceSymbolPalette
                    disabled={!activeSymbolTarget}
                    onInsert={insertSymbolToActiveTarget}
                  />
                )}
              </Stack>
            </Paper>

            {form.questions.map((question, questionIndex) => (
              <Paper key={question.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between" gap={1}>
                    <Typography fontWeight={950}>Câu {questionIndex + 1}</Typography>
                    <IconButton
                      size="small"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          questions: current.questions.filter(
                            (_, index) => index !== questionIndex
                          ),
                        }))
                      }
                    >
                      <DeleteOutlineOutlined />
                    </IconButton>
                  </Stack>
                  <TextField
                    label="Nội dung câu hỏi"
                    multiline
                    minRows={2}
                    value={question.prompt}
                    onClick={() => setActiveSymbolTarget({ kind: 'prompt', questionIndex })}
                    onFocus={() => setActiveSymbolTarget({ kind: 'prompt', questionIndex })}
                    onChange={(event) =>
                      updateQuestion(questionIndex, { prompt: event.target.value })
                    }
                    helperText="Bấm vào ô này rồi chọn ký tự trong bảng để chèn công thức."
                  />
                  {question.prompt && (
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.5, borderRadius: 2, bgcolor: 'background.default' }}
                    >
                      <Typography variant="caption" color="text.secondary" fontWeight={900}>
                        Xem trước
                      </Typography>
                      <Typography component="div" variant="body2" sx={{ mt: 0.75 }}>
                        <MathText text={question.prompt} />
                      </Typography>
                    </Paper>
                  )}
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <FormControl fullWidth>
                      <InputLabel>Kiểu câu hỏi</InputLabel>
                      <Select
                        value={question.type}
                        label="Kiểu câu hỏi"
                        onChange={(event) =>
                          updateQuestion(questionIndex, {
                            type: event.target.value as AssignmentQuestion['type'],
                          })
                        }
                      >
                        <MenuItem value="single_choice">Một đáp án đúng</MenuItem>
                        <MenuItem value="multiple_choice">Nhiều đáp án đúng</MenuItem>
                        <MenuItem value="short_text">Trả lời ngắn</MenuItem>
                      </Select>
                    </FormControl>
                    <TextField
                      label="Điểm"
                      type="number"
                      value={question.points ?? ''}
                      onChange={(event) =>
                        updateQuestion(questionIndex, { points: Number(event.target.value) })
                      }
                      helperText="Điểm của câu này."
                    />
                  </Stack>
                  {question.type !== 'short_text' && (
                    <Stack spacing={1}>
                      {question.options.map((option, optionIndex) => (
                        <Stack key={option.id} direction="row" spacing={1} alignItems="center">
                          {question.type === 'single_choice' ? (
                            <Radio
                              checked={Boolean(option.isCorrect)}
                              onChange={() => setCorrectOption(questionIndex, option.id, true)}
                            />
                          ) : (
                            <Checkbox
                              checked={Boolean(option.isCorrect)}
                              onChange={(event) =>
                                setCorrectOption(questionIndex, option.id, event.target.checked)
                              }
                            />
                          )}
                          <TextField
                            fullWidth
                            size="small"
                            multiline
                            label={`Đáp án ${optionIndex + 1}`}
                            value={option.text}
                            onClick={() =>
                              setActiveSymbolTarget({
                                kind: 'option',
                                questionIndex,
                                optionId: option.id,
                              })
                            }
                            onFocus={() =>
                              setActiveSymbolTarget({
                                kind: 'option',
                                questionIndex,
                                optionId: option.id,
                              })
                            }
                            onChange={(event) =>
                              updateQuestion(questionIndex, {
                                options: question.options.map((item) =>
                                  item.id === option.id
                                    ? { ...item, text: event.target.value }
                                    : item
                                ),
                              })
                            }
                            helperText="Chọn radio/checkbox bên trái để đánh dấu đáp án đúng."
                          />
                          {option.text && (
                            <Paper
                              variant="outlined"
                              sx={{
                                minWidth: { xs: '100%', sm: 220 },
                                p: 1,
                                borderRadius: 2,
                                bgcolor: 'background.default',
                              }}
                            >
                              <Typography variant="caption" color="text.secondary" fontWeight={900}>
                                Preview
                              </Typography>
                              <Typography component="div" variant="body2">
                                <MathText text={option.text} />
                              </Typography>
                            </Paper>
                          )}
                        </Stack>
                      ))}
                      <Button size="small" onClick={() => addOption(questionIndex)}>
                        Thêm đáp án
                      </Button>
                    </Stack>
                  )}
                </Stack>
              </Paper>
            ))}
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setFormOpen(false)}>Hủy</Button>
          <Tooltip title="Giao bài tập cho lớp đã chọn">
            <span>
              <Button
                variant="contained"
                disabled={
                  !form.classId ||
                  !form.title ||
                  Boolean(autoGradeError) ||
                  createMutation.isPending
                }
                onClick={() => createMutation.mutate()}
              >
                Tạo bài tập
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(viewTarget)}
        onClose={() => setViewTarget(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<VisibilityOutlined />}
          title="Chi tiết bài làm"
          helper={`Xem nội dung học sinh đã nộp cho bài ${selectedAssignment?.title || 'tập'}.`}
          chipLabel={viewTarget?.studentName || 'Học sinh'}
          tooltip="Hiển thị câu trả lời trực tuyến, ghi chú, tệp đính kèm và kết quả chấm."
          onClose={() => setViewTarget(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {viewTarget && selectedAssignment && (
            <Stack spacing={2.5} mt={1}>
              <Paper variant="outlined" sx={{ ...s.listItem, bgcolor: 'action.hover' }}>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  justifyContent="space-between"
                  gap={1.5}
                >
                  <Box>
                    <Typography fontWeight={950}>{viewTarget.studentName || 'Học sinh'}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {viewTarget.studentCode || 'Chưa có mã học sinh'} · Nộp lúc{' '}
                      {viewTarget.submittedAt ? formatDate(viewTarget.submittedAt) : 'chưa rõ'}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip
                      size="small"
                      color={viewTarget.status === 'graded' ? 'success' : 'warning'}
                      label={statusLabel(viewTarget)}
                    />
                    {viewTarget.isLate && <Chip size="small" color="error" label="Nộp muộn" />}
                  </Stack>
                </Stack>
              </Paper>

              <Box>
                <Typography variant="subtitle1" fontWeight={950} mb={1}>
                  Nội dung học sinh gửi
                </Typography>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {viewTarget.contentText || 'Học sinh không nhập ghi chú kèm bài làm.'}
                  </Typography>
                </Paper>
              </Box>

              {viewTarget.attachmentUrls.length > 0 && (
                <Box>
                  <Typography variant="subtitle1" fontWeight={950} mb={1}>
                    Tệp bài làm
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {viewTarget.attachmentUrls.map((url, index) => (
                      <DocumentAttachment
                        key={url}
                        document={{
                          name: `Bài làm ${viewTarget.studentName || 'học sinh'} - file ${index + 1}`,
                          url: resolveAttachmentUrl(url),
                        }}
                        label={`Xem file bài làm ${index + 1}`}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              <Box>
                <Typography variant="subtitle1" fontWeight={950} mb={1}>
                  Câu trả lời trực tuyến
                </Typography>
                {selectedAssignment.questions.length === 0 ? (
                  <Alert severity="info">Bài tập này không có câu hỏi trực tuyến.</Alert>
                ) : (
                  <Stack spacing={1.5}>
                    {selectedAssignment.questions.map((question, index) => {
                      const result = getAnswerDisplay(question, viewTarget)
                      const correctness = result.isCorrect
                      return (
                        <Paper key={question.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                          <Stack spacing={1.25}>
                            <Stack
                              direction={{ xs: 'column', sm: 'row' }}
                              justifyContent="space-between"
                              gap={1}
                            >
                              <Typography fontWeight={900}>
                                Câu {index + 1}: <MathText text={question.prompt} />
                              </Typography>
                              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {question.points != null && (
                                  <Chip size="small" label={`${question.points} điểm`} />
                                )}
                                {correctness != null && (
                                  <Chip
                                    size="small"
                                    color={correctness ? 'success' : 'error'}
                                    label={correctness ? 'Đúng' : 'Chưa đúng'}
                                  />
                                )}
                              </Stack>
                            </Stack>
                            <Box
                              sx={{
                                p: 1.5,
                                borderRadius: 1.5,
                                bgcolor:
                                  correctness === true
                                    ? 'rgba(16, 185, 129, 0.10)'
                                    : correctness === false
                                      ? 'rgba(239, 68, 68, 0.10)'
                                      : 'action.hover',
                              }}
                            >
                              <Typography variant="caption" color="text.secondary" fontWeight={800}>
                                Câu trả lời của học sinh
                              </Typography>
                              <Typography variant="body2" fontWeight={750} mt={0.5}>
                                <MathText text={result.text} />
                              </Typography>
                            </Box>
                            {result.answer?.score != null && (
                              <Typography variant="caption" color="text.secondary">
                                Điểm câu này: {result.answer.score}
                              </Typography>
                            )}
                          </Stack>
                        </Paper>
                      )
                    })}
                  </Stack>
                )}
              </Box>

              {viewTarget.status === 'graded' && (
                <Stack spacing={1.5}>
                  <Alert severity="success">
                    Điểm: {viewTarget.score ?? 0}/
                    {viewTarget.maxScore ?? selectedAssignment.maxScore ?? 10}
                    {viewTarget.feedback ? ` · Nhận xét: ${viewTarget.feedback}` : ''}
                  </Alert>
                  {viewTarget.feedbackAttachmentUrls.length > 0 && (
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {viewTarget.feedbackAttachmentUrls.map((url, index) => (
                        <DocumentAttachment
                          key={url}
                          document={{
                            name: `Ảnh nhận xét ${index + 1}`,
                            url: resolveAttachmentUrl(url),
                          }}
                          label={`Ảnh nhận xét ${index + 1}`}
                        />
                      ))}
                    </Stack>
                  )}
                </Stack>
              )}
            </Stack>
          )}
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setViewTarget(null)}>Đóng</Button>
          {viewTarget?.status !== 'graded' && viewTarget && (
            <Button
              variant="contained"
              startIcon={<GradeOutlined />}
              onClick={() => openGradeDialog(viewTarget)}
            >
              Chấm bài này
            </Button>
          )}
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(gradeTarget)}
        onClose={() => setGradeTarget(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<GradeOutlined />}
          title="Chấm điểm bài nộp"
          helper="Nhập điểm và phản hồi ngắn để học sinh biết kết quả cùng nhận xét của giáo viên."
          chipLabel={gradeTarget?.studentName || 'Bài nộp'}
          tone="success"
          tooltip="Điểm và nhận xét sẽ hiển thị trong bài tập của học sinh."
          onClose={() => setGradeTarget(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            {gradeMutation.isError && <Alert severity="error">Không chấm được bài nộp.</Alert>}
            <TextField
              label="Điểm"
              type="number"
              value={score}
              onChange={(event) => setScore(event.target.value)}
              helperText="Nhập điểm theo thang điểm tối đa của bài tập."
            />
            <TextField
              label="Nhận xét"
              multiline
              minRows={4}
              value={feedback}
              onChange={(event) => setFeedback(event.target.value)}
              helperText="Gợi ý phần đúng, phần cần sửa hoặc hướng làm tiếp theo."
            />
            <Tooltip title="Chọn một hoặc nhiều ảnh minh họa cho phần nhận xét">
              <Button component="label" variant="outlined" startIcon={<AttachFileOutlined />}>
                Upload ảnh nhận xét
                <Box
                  component="input"
                  type="file"
                  multiple
                  accept="image/*"
                  sx={{ display: 'none' }}
                  onChange={(event) => {
                    const selectedFiles = Array.from(event.target.files ?? [])
                    setFeedbackImages((current) => [...current, ...selectedFiles])
                    event.currentTarget.value = ''
                  }}
                />
              </Button>
            </Tooltip>
            <FileUploadPreviewGrid
              files={feedbackImages}
              onRemove={(index) =>
                setFeedbackImages((current) =>
                  current.filter((_, fileIndex) => fileIndex !== index)
                )
              }
            />
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setGradeTarget(null)}>Hủy</Button>
          <Tooltip title="Lưu điểm và nhận xét cho bài nộp">
            <span>
              <Button
                variant="contained"
                disabled={!score || gradeMutation.isPending}
                onClick={() => gradeMutation.mutate()}
              >
                Lưu điểm
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(releaseTarget)}
        onClose={() => setReleaseTarget(null)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<LockOpenOutlined />}
          title="Mở đáp án bài tập"
          helper={releaseTarget?.title || 'Bài tập'}
          chipLabel="Không thể hoàn tác"
          tone="warning"
          tooltip="Học sinh sẽ xem được đáp án và không thể nộp lại sau thao tác này."
          onClose={() => setReleaseTarget(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Alert severity="warning">
            Sau khi mở đáp án, học sinh có thể xem đáp án đúng, bài làm và ảnh nhận xét của giáo
            viên. Bài tập sẽ bị khóa nộp lại.
          </Alert>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setReleaseTarget(null)}>Hủy</Button>
          <Button
            variant="contained"
            color="warning"
            disabled={releaseAnswersMutation.isPending}
            onClick={() => releaseAnswersMutation.mutate()}
          >
            Xác nhận mở đáp án
          </Button>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
