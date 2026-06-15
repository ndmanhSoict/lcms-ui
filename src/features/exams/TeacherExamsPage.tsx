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
  InputLabel,
  MenuItem,
  Paper,
  Radio,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import AddRounded from '@mui/icons-material/AddRounded'
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import FactCheckOutlined from '@mui/icons-material/FactCheckOutlined'
import LibraryAddCheckOutlined from '@mui/icons-material/LibraryAddCheckOutlined'
import PreviewOutlined from '@mui/icons-material/PreviewOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import TaskAltOutlined from '@mui/icons-material/TaskAltOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { AppDialogActions, AppDialogHeader, appDialogPaperSx, dialogContentSx } from '@/components/dialog'
import { MathText } from '@/components/math'
import { getTeacherClassOptions } from '@/features/teacher-teaching/teacher-teaching.api'
import { useAuthStore } from '@/stores/authStore'
import {
  createExam,
  getExamAttempts,
  getTeacherExams,
  publishExam,
  publishExamResults,
} from './exams.api'
import type {
  ExamFormValues,
  ExamItem,
  ExamQuestion,
  ExamQuestionType,
  TrueFalseStatement,
} from './types'

const EMPTY_EXAMS: ExamItem[] = []

function formatDate(value?: string) {
  if (!value) return 'Không giới hạn'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Không giới hạn'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function formatStatus(value: string) {
  if (value === 'published') return 'Đã công bố'
  if (value === 'closed') return 'Đã đóng'
  return 'Nháp'
}

function createBlankQuestion(type: ExamQuestionType = 'multiple_choice'): ExamQuestion {
  const id = `q_${Date.now()}_${Math.random().toString(16).slice(2)}`
  const options = ['A', 'B', 'C', 'D'].map((key) => ({ key, content: '' }))
  const statements: TrueFalseStatement[] = ['A', 'B', 'C', 'D'].map((key) => ({
    key,
    content: '',
    answer: true,
  }))

  return {
    id,
    questionType: type,
    content: '',
    imageUrl: '',
    options,
    statements,
    correctAnswer: type === 'short_answer' ? '' : 'A',
    score: type === 'true_false' ? 1 : 0.25,
    order: 0,
  }
}

function defaultForm(classId = ''): ExamFormValues {
  return {
    classId,
    targetType: 'class',
    title: '',
    description: '',
    durationMinutes: '45',
    passingScore: '',
    availableFrom: '',
    availableTo: '',
    shuffleQuestions: false,
    shuffleOptions: false,
    questions: [createBlankQuestion()],
  }
}

function MetricCard({
  label,
  value,
  helper,
  color,
  icon: Icon,
}: {
  label: string
  value: string | number
  helper: string
  color: string
  icon: typeof QuizOutlined
}) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.25,
        borderRadius: 2,
        border: '1px solid',
        borderColor: alpha(color, 0.22),
        bgcolor: 'background.paper',
      }}
    >
      <Stack direction="row" spacing={1.25} alignItems="center">
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: alpha(color, 0.12),
            color,
          }}
        >
          <Icon />
        </Box>
        <Box minWidth={0}>
          <Typography variant="body2" color="text.secondary" fontWeight={850}>
            {label}
          </Typography>
          <Typography variant="h5" fontWeight={950}>
            {value}
          </Typography>
        </Box>
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {helper}
      </Typography>
    </Paper>
  )
}

export function TeacherExamsPage() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const [classFilter, setClassFilter] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<ExamFormValues>(() => defaultForm())
  const [attemptExam, setAttemptExam] = useState<ExamItem | null>(null)

  const classesQuery = useQuery({
    queryKey: ['teacher', 'exam-class-options', user?.id],
    enabled: Boolean(user?.id),
    queryFn: () => getTeacherClassOptions(user?.id ?? ''),
  })

  const examsQuery = useQuery({
    queryKey: ['teacher-exams'],
    queryFn: getTeacherExams,
  })

  const attemptsQuery = useQuery({
    queryKey: ['teacher-exams', attemptExam?.id, 'attempts'],
    enabled: Boolean(attemptExam?.id),
    queryFn: () => getExamAttempts(attemptExam?.id ?? ''),
  })

  const createMutation = useMutation({
    mutationFn: () => createExam(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['teacher-exams'] })
      setFormOpen(false)
      setForm(defaultForm(classFilter || classesQuery.data?.[0]?.id || ''))
    },
  })

  const publishMutation = useMutation({
    mutationFn: publishExam,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacher-exams'] }),
  })

  const publishResultsMutation = useMutation({
    mutationFn: publishExamResults,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teacher-exams'] }),
  })

  const exams = examsQuery.data ?? EMPTY_EXAMS
  const filteredExams = classFilter ? exams.filter((exam) => exam.classId === classFilter) : exams
  const summary = useMemo(
    () => ({
      total: exams.length,
      published: exams.filter((exam) => exam.status === 'published').length,
      attempts: exams.reduce((sum, exam) => sum + exam.attemptCount, 0),
      results: exams.filter((exam) => exam.resultPublished).length,
    }),
    [exams],
  )

  const updateQuestion = (index: number, patch: Partial<ExamQuestion>) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...patch } : question,
      ),
    }))
  }

  const updateOption = (questionIndex: number, optionIndex: number, content: string) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: question.options.map((option, optIndex) =>
                optIndex === optionIndex ? { ...option, content } : option,
              ),
            }
          : question,
      ),
    }))
  }

  const updateStatement = (questionIndex: number, statementIndex: number, patch: Partial<TrueFalseStatement>) => {
    setForm((current) => ({
      ...current,
      questions: current.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              statements: question.statements.map((statement, stIndex) =>
                stIndex === statementIndex ? { ...statement, ...patch } : statement,
              ),
            }
          : question,
      ),
    }))
  }

  const openCreate = () => {
    const activeClassId = classFilter || classesQuery.data?.[0]?.id || ''
    setForm(defaultForm(activeClassId))
    setFormOpen(true)
  }

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 } }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          borderRadius: 2,
          color: 'common.white',
          background: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 48%, #F59E0B 100%)',
          overflow: 'hidden',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2}>
          <Box>
            <Chip
              icon={<AutoAwesomeOutlined />}
              label="Đề thi THPT"
              sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: 'white', fontWeight: 900 }}
            />
            <Typography variant="h4" fontWeight={950} mt={1.5}>
              Tạo và quản lý đề thi
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)', maxWidth: 760, mt: 1 }}>
              Soạn đề với 3 dạng câu hỏi hiện hành: trắc nghiệm 4 lựa chọn, đúng/sai 4 ý và trả
              lời ngắn. Kết quả chỉ hiển thị cho học sinh khi giáo viên công bố.
            </Typography>
          </Box>
          <Button
            variant="contained"
            color="warning"
            startIcon={<AddRounded />}
            onClick={openCreate}
            disabled={!classesQuery.data?.length}
            sx={{ alignSelf: { xs: 'stretch', md: 'center' }, fontWeight: 900 }}
          >
            Tạo đề thi
          </Button>
        </Stack>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2 }}>
        <MetricCard label="Tổng đề" value={summary.total} helper="đề đã tạo" color="#2563EB" icon={QuizOutlined} />
        <MetricCard label="Đã công bố" value={summary.published} helper="đề học sinh có thể thi" color="#10B981" icon={TaskAltOutlined} />
        <MetricCard label="Bài làm" value={summary.attempts} helper="lượt làm đã ghi nhận" color="#F59E0B" icon={FactCheckOutlined} />
        <MetricCard label="Đã mở điểm" value={summary.results} helper="đề đã công bố kết quả" color="#7C3AED" icon={VisibilityOutlined} />
      </Box>

      {(createMutation.isError || publishMutation.isError || publishResultsMutation.isError) && (
        <Alert severity="error">Không xử lý được thao tác đề thi. Kiểm tra dữ liệu nhập và thử lại.</Alert>
      )}

      <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <FormControl size="small" sx={{ minWidth: 260 }}>
          <InputLabel>Lọc theo lớp/khóa</InputLabel>
          <Select value={classFilter} label="Lọc theo lớp/khóa" onChange={(event) => setClassFilter(event.target.value)}>
            <MenuItem value="">Tất cả</MenuItem>
            {(classesQuery.data ?? []).map((item) => (
              <MenuItem key={item.id} value={item.id}>
                {item.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
        <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
          <Typography variant="subtitle1" fontWeight={950}>
            Danh sách đề thi
          </Typography>
          <Chip label={`${filteredExams.length} đề`} sx={{ fontWeight: 850 }} />
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Đề thi</TableCell>
                <TableCell>Lớp/khóa</TableCell>
                <TableCell>Thời lượng</TableCell>
                <TableCell>Trạng thái</TableCell>
                <TableCell align="right">Bài làm</TableCell>
                <TableCell align="right">Thao tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {examsQuery.isLoading ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Stack alignItems="center" py={5}>
                      <CircularProgress />
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : filteredExams.length ? (
                filteredExams.map((exam) => (
                  <TableRow key={exam.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight={950}>
                        {exam.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {exam.questionCount} câu · mở từ {formatDate(exam.availableFrom)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={850}>
                        {exam.className}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {exam.targetType === 'course' ? 'Khóa học' : 'Lớp học'}
                      </Typography>
                    </TableCell>
                    <TableCell>{exam.durationMinutes} phút</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={formatStatus(exam.status)}
                        color={exam.status === 'published' ? 'success' : 'default'}
                        sx={{ fontWeight: 850 }}
                      />
                      {exam.resultPublished && <Chip size="small" label="Đã mở điểm" sx={{ ml: 0.75, fontWeight: 850 }} />}
                    </TableCell>
                    <TableCell align="right">{exam.attemptCount}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <Button size="small" variant="outlined" onClick={() => setAttemptExam(exam)}>
                          Bài làm
                        </Button>
                        <Tooltip title="Công bố đề để học sinh vào thi">
                          <span>
                            <Button
                              size="small"
                              variant="contained"
                              disabled={exam.status !== 'draft' || publishMutation.isPending}
                              onClick={() => publishMutation.mutate(exam.id)}
                            >
                              Công bố
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip title="Cho phép học sinh xem kết quả">
                          <span>
                            <Button
                              size="small"
                              color="success"
                              variant="contained"
                              disabled={exam.resultPublished || publishResultsMutation.isPending}
                              onClick={() => publishResultsMutation.mutate(exam.id)}
                            >
                              Mở điểm
                            </Button>
                          </span>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <QuizOutlined color="disabled" />
                      <Typography variant="subtitle2" fontWeight={900} mt={1}>
                        Chưa có đề thi nào
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Box>
      </Paper>

      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="lg" fullWidth PaperProps={{ sx: appDialogPaperSx }}>
        <AppDialogHeader
          icon={<QuizOutlined />}
          title="Tạo đề thi"
          helper="Đề tạo xong ở trạng thái nháp. Bấm công bố trong danh sách để học sinh có thể vào thi."
          chipLabel="3 dạng THPT"
          tooltip="Trắc nghiệm cần 4 lựa chọn; đúng/sai cần 4 ý; trả lời ngắn có thể nhập nhiều đáp án, ngăn cách bằng dấu chấm phẩy."
          onClose={() => setFormOpen(false)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          <Stack spacing={2} mt={1}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Lớp/khóa học</InputLabel>
                <Select value={form.classId} label="Lớp/khóa học" onChange={(event) => setForm((current) => ({ ...current, classId: event.target.value }))}>
                  {(classesQuery.data ?? []).map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField select label="Phạm vi đề thi" value={form.targetType} onChange={(event) => setForm((current) => ({ ...current, targetType: event.target.value as ExamFormValues['targetType'] }))} helperText="Chọn khóa học nếu lớp hiện tại là lớp dạng course.">
                <MenuItem value="class">Lớp học</MenuItem>
                <MenuItem value="course">Khóa học</MenuItem>
              </TextField>
              <TextField label="Tiêu đề" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} helperText="Ví dụ: Đề ôn tập giữa kỳ Toán 12." />
              <TextField label="Thời lượng phút" type="number" value={form.durationMinutes} onChange={(event) => setForm((current) => ({ ...current, durationMinutes: event.target.value }))} helperText="Hết thời gian, hệ thống xóa nháp chưa nộp." />
              <TextField type="datetime-local" label="Mở thi từ" value={form.availableFrom} onChange={(event) => setForm((current) => ({ ...current, availableFrom: event.target.value }))} InputLabelProps={{ shrink: true }} helperText="Để trống nếu mở ngay sau khi công bố." />
              <TextField type="datetime-local" label="Đóng thi lúc" value={form.availableTo} onChange={(event) => setForm((current) => ({ ...current, availableTo: event.target.value }))} InputLabelProps={{ shrink: true }} helperText="Sau thời điểm này học sinh không thể bắt đầu làm." />
            </Box>
            <TextField label="Mô tả / hướng dẫn" multiline minRows={3} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} helperText="Nêu cấu trúc đề, lưu ý làm bài hoặc quy định phòng thi." />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControlLabel control={<Switch checked={form.shuffleQuestions} onChange={(event) => setForm((current) => ({ ...current, shuffleQuestions: event.target.checked }))} />} label="Đảo câu hỏi" />
              <FormControlLabel control={<Switch checked={form.shuffleOptions} onChange={(event) => setForm((current) => ({ ...current, shuffleOptions: event.target.checked }))} />} label="Đảo đáp án trắc nghiệm" />
            </Stack>
            <Divider />
            <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
              <Typography variant="subtitle1" fontWeight={950}>
                Câu hỏi
              </Typography>
              <Button startIcon={<AddRounded />} onClick={() => setForm((current) => ({ ...current, questions: [...current.questions, createBlankQuestion()] }))}>
                Thêm câu
              </Button>
            </Stack>
            {form.questions.map((question, index) => (
              <Paper key={question.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Stack spacing={1.5}>
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
                    <TextField select label={`Câu ${index + 1}`} value={question.questionType} onChange={(event) => updateQuestion(index, { questionType: event.target.value as ExamQuestionType })} sx={{ minWidth: 220 }}>
                      <MenuItem value="multiple_choice">Trắc nghiệm 4 lựa chọn</MenuItem>
                      <MenuItem value="true_false">Đúng / sai 4 ý</MenuItem>
                      <MenuItem value="short_answer">Trả lời ngắn</MenuItem>
                    </TextField>
                    <TextField label="Điểm" type="number" value={question.score} onChange={(event) => updateQuestion(index, { score: Number(event.target.value) })} sx={{ width: { xs: '100%', md: 140 } }} />
                    <Button color="error" onClick={() => setForm((current) => ({ ...current, questions: current.questions.filter((_, questionIndex) => questionIndex !== index) }))}>
                      Xóa
                    </Button>
                  </Stack>
                  <TextField label="Nội dung câu hỏi" multiline minRows={2} value={question.content} onChange={(event) => updateQuestion(index, { content: event.target.value })} helperText="Có thể nhập công thức dạng LaTeX giữa \\( ... \\)." />
                  {question.content && (
                    <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={900}>
                        Xem trước
                      </Typography>
                      <Typography component="div" variant="body2">
                        <MathText text={question.content} />
                      </Typography>
                    </Paper>
                  )}
                  {question.questionType === 'multiple_choice' && (
                    <Stack spacing={1}>
                      {question.options.map((option, optionIndex) => (
                        <Stack key={option.key} direction="row" spacing={1} alignItems="center">
                          <Radio checked={question.correctAnswer === option.key} onChange={() => updateQuestion(index, { correctAnswer: option.key })} />
                          <TextField fullWidth label={`Đáp án ${option.key}`} value={option.content} onChange={(event) => updateOption(index, optionIndex, event.target.value)} />
                        </Stack>
                      ))}
                    </Stack>
                  )}
                  {question.questionType === 'true_false' && (
                    <Stack spacing={1}>
                      {question.statements.map((statement, statementIndex) => (
                        <Stack key={statement.key} direction={{ xs: 'column', md: 'row' }} spacing={1} alignItems={{ xs: 'stretch', md: 'center' }}>
                          <TextField fullWidth label={`Ý ${statement.key}`} value={statement.content} onChange={(event) => updateStatement(index, statementIndex, { content: event.target.value })} />
                          <FormControlLabel control={<Checkbox checked={statement.answer} onChange={(event) => updateStatement(index, statementIndex, { answer: event.target.checked })} />} label={statement.answer ? 'Đúng' : 'Sai'} />
                        </Stack>
                      ))}
                    </Stack>
                  )}
                  {question.questionType === 'short_answer' && (
                    <TextField label="Đáp án trả lời ngắn" value={String(question.correctAnswer ?? '')} onChange={(event) => updateQuestion(index, { correctAnswer: event.target.value })} helperText="Có thể nhập nhiều đáp án đúng, ngăn cách bằng dấu chấm phẩy." />
                  )}
                </Stack>
              </Paper>
            ))}
          </Stack>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setFormOpen(false)}>Đóng</Button>
          <Tooltip title="Lưu đề thi ở trạng thái nháp">
            <span>
              <Button variant="contained" disabled={!form.classId || !form.title || createMutation.isPending} onClick={() => createMutation.mutate()}>
                Tạo đề
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog open={Boolean(attemptExam)} onClose={() => setAttemptExam(null)} maxWidth="md" fullWidth PaperProps={{ sx: appDialogPaperSx }}>
        <AppDialogHeader
          icon={<LibraryAddCheckOutlined />}
          title={attemptExam?.title || 'Bài làm'}
          helper="Theo dõi bài làm của học sinh và trạng thái điểm."
          chipLabel={`${attemptExam?.attemptCount ?? 0} lượt`}
          tooltip="Điểm chỉ hiển thị cho học sinh sau khi giáo viên bấm Mở điểm."
          onClose={() => setAttemptExam(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {attemptsQuery.isLoading ? (
            <Stack alignItems="center" py={5}>
              <CircularProgress />
            </Stack>
          ) : (attemptsQuery.data ?? []).length ? (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Học sinh</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell>Thời gian nộp</TableCell>
                  <TableCell align="right">Điểm</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(attemptsQuery.data ?? []).map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>
                      <Typography variant="body2" fontWeight={900}>
                        {row.studentName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {row.studentCode || row.studentEmail}
                      </Typography>
                    </TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell>{formatDate(row.submittedAt)}</TableCell>
                    <TableCell align="right">
                      {row.score == null ? '-' : `${row.score}/${row.totalScore ?? ''}`}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Box sx={{ py: 6, textAlign: 'center' }}>
              <PreviewOutlined color="disabled" />
              <Typography variant="subtitle2" fontWeight={900} mt={1}>
                Chưa có học sinh làm bài
              </Typography>
            </Box>
          )}
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setAttemptExam(null)}>Đóng</Button>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
