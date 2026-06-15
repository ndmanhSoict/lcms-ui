import { useEffect, useMemo, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  FormControl,
  FormControlLabel,
  MenuItem,
  Paper,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import TimerOutlined from '@mui/icons-material/TimerOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { AppDialogActions, AppDialogHeader, appDialogPaperSx, dialogContentSx } from '@/components/dialog'
import { MathText } from '@/components/math'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { useAuthStore } from '@/stores/authStore'
import {
  getExamResult,
  getStudentExams,
  saveExamDraft,
  startExamAttempt,
  submitExamAttempt,
} from './exams.api'
import type { ExamAnswer, ExamAttempt, ExamItem, ExamQuestion } from './types'

const EMPTY_EXAMS: ExamItem[] = []

function formatDate(value?: string) {
  if (!value) return 'Không giới hạn'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Không giới hạn'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function formatSeconds(seconds: number) {
  const safe = Math.max(0, seconds)
  const minutes = Math.floor(safe / 60)
  const remain = safe % 60
  return `${String(minutes).padStart(2, '0')}:${String(remain).padStart(2, '0')}`
}

function getAttemptLabel(exam: ExamItem) {
  if (!exam.myAttempt) return exam.isOpen ? 'Sẵn sàng thi' : 'Chưa mở'
  if (exam.myAttempt.status === 'in_progress') return 'Đang làm'
  if (exam.myAttempt.resultVisible) return 'Đã có kết quả'
  return 'Chờ công bố điểm'
}

function getAnswer(answers: ExamAnswer[], questionId: string) {
  return answers.find((answer) => answer.questionId === questionId)?.answer
}

function upsertAnswer(answers: ExamAnswer[], nextAnswer: ExamAnswer) {
  return [...answers.filter((answer) => answer.questionId !== nextAnswer.questionId), nextAnswer]
}

function isAnswered(question: ExamQuestion, value: unknown) {
  if (question.questionType === 'true_false') return Object.keys((value ?? {}) as Record<string, boolean>).length > 0
  return value != null && String(value).trim().length > 0
}

export function StudentExamsPage() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const [activeExam, setActiveExam] = useState<ExamItem | null>(null)
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null)
  const [answers, setAnswers] = useState<ExamAnswer[]>([])
  const [remainingSeconds, setRemainingSeconds] = useState(0)
  const answersRef = useRef<ExamAnswer[]>([])

  const examsQuery = useQuery({
    queryKey: ['student-exams'],
    queryFn: getStudentExams,
  })

  const startMutation = useMutation({
    mutationFn: startExamAttempt,
    onSuccess: (data) => {
      setAttempt(data)
      setAnswers(data.answers)
      setRemainingSeconds(data.timeRemainingSeconds)
    },
  })

  const saveDraftMutation = useMutation({
    mutationFn: ({ attemptId, draftAnswers }: { attemptId: string; draftAnswers: ExamAnswer[] }) =>
      saveExamDraft(attemptId, draftAnswers),
    onSuccess: (data) => {
      if (data.status !== 'in_progress') {
        setAttempt(data)
        setAnswers(data.answers)
        queryClient.invalidateQueries({ queryKey: ['student-exams'] })
      }
    },
  })

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!attempt) throw new Error('Chưa có bài làm.')
      return submitExamAttempt(attempt.id, answers)
    },
    onSuccess: async (data) => {
      setAttempt(data)
      setAnswers([])
      await queryClient.invalidateQueries({ queryKey: ['student-exams'] })
    },
  })

  const resultMutation = useMutation({
    mutationFn: getExamResult,
    onSuccess: (data) => {
      setAttempt(data)
      setAnswers([])
      setActiveExam(data.exam)
    },
  })

  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  useEffect(() => {
    if (!attempt || attempt.status !== 'in_progress') return undefined
    const timeout = window.setTimeout(() => {
      saveDraftMutation.mutate({ attemptId: attempt.id, draftAnswers: answersRef.current })
    }, 1200)
    return () => window.clearTimeout(timeout)
  }, [answers, attempt?.id, attempt?.status])

  useEffect(() => {
    if (!attempt || attempt.status !== 'in_progress') return undefined
    setRemainingSeconds(attempt.timeRemainingSeconds)
    const interval = window.setInterval(() => {
      setRemainingSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(interval)
          saveDraftMutation.mutate({ attemptId: attempt.id, draftAnswers: answersRef.current })
          return 0
        }
        return current - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [attempt?.id, attempt?.status, attempt?.timeRemainingSeconds])

  const exams = examsQuery.data ?? EMPTY_EXAMS
  const summary = useMemo(
    () => ({
      total: exams.length,
      open: exams.filter((exam) => exam.isOpen && !exam.myAttempt).length,
      inProgress: exams.filter((exam) => exam.myAttempt?.status === 'in_progress').length,
      result: exams.filter((exam) => exam.myAttempt?.resultVisible).length,
    }),
    [exams],
  )
  const questionCount = attempt?.exam.questions.length ?? 0
  const answeredCount = attempt
    ? attempt.exam.questions.filter((question) => isAnswered(question, getAnswer(answers, question.id))).length
    : 0

  const openExam = (exam: ExamItem) => {
    setActiveExam(exam)
    setAttempt(null)
    setAnswers([])
    startMutation.mutate(exam.id)
  }

  const viewResult = (exam: ExamItem) => {
    if (!exam.myAttempt?.id) return
    setActiveExam(exam)
    resultMutation.mutate(exam.myAttempt.id)
  }

  const setAnswer = (questionId: string, answer: unknown) => {
    setAnswers((current) => upsertAnswer(current, { questionId, answer }))
  }

  const renderQuestion = (question: ExamQuestion, index: number) => {
    const value = getAnswer(answers, question.id)

    return (
      <Paper key={question.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" gap={1}>
            <Typography component="div" fontWeight={950}>
              Câu {index + 1} ({question.score} điểm): <MathText text={question.content} />
            </Typography>
            <Chip
              size="small"
              label={isAnswered(question, value) ? 'Đã trả lời' : 'Chưa trả lời'}
              color={isAnswered(question, value) ? 'success' : 'default'}
              sx={{ fontWeight: 850 }}
            />
          </Stack>
          {question.questionType === 'multiple_choice' && (
            <RadioGroup value={typeof value === 'string' ? value : ''} onChange={(event) => setAnswer(question.id, event.target.value)}>
              {question.options.map((option) => (
                <FormControlLabel
                  key={option.key}
                  value={option.key}
                  control={<Radio />}
                  label={
                    <Typography component="span">
                      <strong>{option.key}.</strong> <MathText text={option.content} />
                    </Typography>
                  }
                />
              ))}
            </RadioGroup>
          )}
          {question.questionType === 'true_false' && (
            <Stack spacing={1}>
              {question.options.map((option) => {
                const answerMap = (value ?? {}) as Record<string, boolean>
                return (
                  <Paper key={option.key} variant="outlined" sx={{ p: 1.25, borderRadius: 2, bgcolor: 'background.default' }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
                      <Typography component="div" sx={{ flex: 1 }}>
                        <strong>{option.key}.</strong> <MathText text={option.content} />
                      </Typography>
                      <FormControl size="small" sx={{ minWidth: 130 }}>
                        <Select
                          displayEmpty
                          value={answerMap[option.key] == null ? '' : String(answerMap[option.key])}
                          onChange={(event) =>
                            setAnswer(question.id, {
                              ...answerMap,
                              [option.key]: event.target.value === 'true',
                            })
                          }
                        >
                          <MenuItem value="">Chọn</MenuItem>
                          <MenuItem value="true">Đúng</MenuItem>
                          <MenuItem value="false">Sai</MenuItem>
                        </Select>
                      </FormControl>
                    </Stack>
                  </Paper>
                )
              })}
            </Stack>
          )}
          {question.questionType === 'short_answer' && (
            <TextField
              label="Trả lời ngắn"
              value={typeof value === 'string' ? value : ''}
              onChange={(event) => setAnswer(question.id, event.target.value)}
              helperText="Nhập đáp án ngắn gọn. Hệ thống tự chấm theo đáp án giáo viên khai báo."
            />
          )}
        </Stack>
      </Paper>
    )
  }

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 } }}>
      <WelcomeBanner user={user} />

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3 },
          borderRadius: 2,
          color: 'common.white',
          background: 'linear-gradient(135deg, #0EA5E9 0%, #10B981 52%, #F59E0B 100%)',
        }}
      >
        <Chip icon={<AutoAwesomeOutlined />} label="Bài thi trực tuyến" sx={{ bgcolor: 'rgba(255,255,255,0.16)', color: 'white', fontWeight: 900 }} />
        <Typography variant="h4" fontWeight={950} mt={1.5}>
          Bài thi của tôi
        </Typography>
        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.86)', maxWidth: 760, mt: 1 }}>
          Vào thi theo thời gian giáo viên mở. Bài làm được lưu nháp khi còn thời gian, và nháp sẽ
          tự bị xóa nếu hết giờ mà chưa nộp.
        </Typography>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', xl: 'repeat(4, 1fr)' }, gap: 2 }}>
        {[
          ['Tổng bài thi', summary.total, QuizOutlined, '#2563EB'],
          ['Có thể làm', summary.open, AssignmentTurnedInOutlined, '#10B981'],
          ['Đang làm', summary.inProgress, TimerOutlined, '#F59E0B'],
          ['Có kết quả', summary.result, VisibilityOutlined, '#7C3AED'],
        ].map(([label, value, Icon, color]) => (
          <Paper key={String(label)} elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: alpha(String(color), 0.22) }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Box sx={{ width: 40, height: 40, borderRadius: 2, display: 'grid', placeItems: 'center', bgcolor: alpha(String(color), 0.12), color: String(color) }}>
                <Icon />
              </Box>
              <Box>
                <Typography variant="body2" color="text.secondary" fontWeight={850}>
                  {String(label)}
                </Typography>
                <Typography variant="h5" fontWeight={950}>
                  {String(value)}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        ))}
      </Box>

      {(startMutation.isError || submitMutation.isError || resultMutation.isError) && (
        <Alert severity="error">
          Không xử lý được bài thi. Có thể đề chưa mở, đã hết hạn, hết thời gian làm bài hoặc giáo viên chưa công bố kết quả.
        </Alert>
      )}

      <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        {examsQuery.isLoading ? (
          <Stack alignItems="center" py={6}>
            <CircularProgress />
          </Stack>
        ) : exams.length ? (
          <Stack spacing={1.5}>
            {exams.map((exam) => (
              <Paper key={exam.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Stack direction={{ xs: 'column', lg: 'row' }} spacing={1.5} justifyContent="space-between">
                  <Box minWidth={0}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle1" fontWeight={950}>
                        {exam.title}
                      </Typography>
                      <Chip size="small" label={getAttemptLabel(exam)} color={exam.myAttempt?.resultVisible ? 'success' : exam.isOpen ? 'primary' : 'default'} sx={{ fontWeight: 850 }} />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mt={0.75}>
                      {exam.className} · {exam.durationMinutes} phút · {exam.questionCount} câu · đóng lúc {formatDate(exam.availableTo)}
                    </Typography>
                    {exam.myAttempt?.score != null && (
                      <Typography variant="body2" color="success.main" fontWeight={900} mt={0.75}>
                        Điểm: {exam.myAttempt.score}/{exam.myAttempt.totalScore}
                      </Typography>
                    )}
                  </Box>
                  <Stack direction="row" spacing={1} alignItems="center">
                    {exam.myAttempt?.resultVisible ? (
                      <Button variant="contained" color="success" startIcon={<VisibilityOutlined />} onClick={() => viewResult(exam)}>
                        Xem kết quả
                      </Button>
                    ) : exam.myAttempt?.status === 'in_progress' || (!exam.myAttempt && exam.isOpen) ? (
                      <Button variant="contained" startIcon={<QuizOutlined />} disabled={startMutation.isPending} onClick={() => openExam(exam)}>
                        {exam.myAttempt ? 'Tiếp tục' : 'Vào thi'}
                      </Button>
                    ) : (
                      <Button variant="outlined" disabled>
                        {exam.myAttempt ? 'Chờ điểm' : 'Chưa mở'}
                      </Button>
                    )}
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Box sx={{ py: 7, textAlign: 'center' }}>
            <QuizOutlined color="disabled" />
            <Typography variant="subtitle2" fontWeight={900} mt={1}>
              Chưa có bài thi nào
            </Typography>
          </Box>
        )}
      </Paper>

      <Dialog open={Boolean(activeExam && attempt)} onClose={() => setActiveExam(null)} maxWidth="lg" fullWidth PaperProps={{ sx: appDialogPaperSx }}>
        <AppDialogHeader
          icon={<QuizOutlined />}
          title={attempt?.exam.title || activeExam?.title || 'Bài thi'}
          helper={
            attempt?.resultVisible
              ? 'Kết quả đã được giáo viên công bố.'
              : `${answeredCount}/${questionCount} câu đã trả lời · nháp tự lưu khi còn thời gian.`
          }
          chipLabel={attempt?.status === 'in_progress' ? formatSeconds(remainingSeconds) : 'Đã nộp'}
          tone={attempt?.resultVisible ? 'success' : 'primary'}
          tooltip="Hết thời gian, backend sẽ xóa dữ liệu nháp chưa nộp theo yêu cầu."
          onClose={() => setActiveExam(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {!attempt ? (
            <Stack alignItems="center" py={6}>
              <CircularProgress />
            </Stack>
          ) : (
            <Stack spacing={2} mt={1}>
              {attempt.status === 'in_progress' && remainingSeconds <= 60 && (
                <Alert severity={remainingSeconds > 0 ? 'warning' : 'error'}>
                  {remainingSeconds > 0
                    ? `Còn ${formatSeconds(remainingSeconds)}. Hãy kiểm tra và nộp bài.`
                    : 'Đã hết thời gian. Hệ thống sẽ xóa nháp chưa nộp.'}
                </Alert>
              )}
              {attempt.resultVisible && (
                <Alert severity="success">
                  Điểm bài thi: {attempt.score ?? '-'}/{attempt.totalScore ?? '-'}
                </Alert>
              )}
              <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: 'background.default' }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} justifyContent="space-between">
                  <Typography variant="body2" color="text.secondary">
                    Lưu gần nhất: {formatDate(attempt.lastSavedAt)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Hạn nháp: {formatDate(attempt.draftExpiresAt)}
                  </Typography>
                </Stack>
              </Paper>

              {attempt.resultVisible ? (
                <Stack spacing={1.5}>
                  {attempt.answerResults.map((result, index) => {
                    const question = attempt.exam.questions.find((item) => item.id === result.questionId)
                    return (
                      <Paper key={result.questionId} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <Stack spacing={1}>
                          <Stack direction="row" justifyContent="space-between" gap={1}>
                            <Typography component="div" fontWeight={950}>
                              Câu {index + 1}: {question ? <MathText text={question.content} /> : result.questionId}
                            </Typography>
                            <Chip
                              size="small"
                              label={`${result.scoreEarned} điểm`}
                              color={result.isCorrect ? 'success' : 'error'}
                              sx={{ fontWeight: 850 }}
                            />
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            Đáp án của bạn: {JSON.stringify(result.studentAnswer ?? '')}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Đáp án đúng: {JSON.stringify(result.correctAnswer ?? '')}
                          </Typography>
                        </Stack>
                      </Paper>
                    )
                  })}
                </Stack>
              ) : (
                attempt.exam.questions.map(renderQuestion)
              )}
            </Stack>
          )}
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setActiveExam(null)}>Đóng</Button>
          {attempt?.status === 'in_progress' && (
            <>
              <Button
                variant="outlined"
                disabled={saveDraftMutation.isPending || remainingSeconds <= 0}
                onClick={() => saveDraftMutation.mutate({ attemptId: attempt.id, draftAnswers: answers })}
              >
                Lưu nháp
              </Button>
              <Tooltip title="Nộp bài trước khi hết giờ để hệ thống chấm và lưu kết quả">
                <span>
                  <Button variant="contained" disabled={submitMutation.isPending || remainingSeconds <= 0} onClick={() => submitMutation.mutate()}>
                    Nộp bài
                  </Button>
                </span>
              </Tooltip>
            </>
          )}
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
