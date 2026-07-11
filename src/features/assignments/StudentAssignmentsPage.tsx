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
  FormControlLabel,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import AssignmentTurnedInOutlined from '@mui/icons-material/AssignmentTurnedInOutlined'
import AttachFileOutlined from '@mui/icons-material/AttachFileOutlined'
import {
  AppDialogActions,
  AppDialogHeader,
  appDialogPaperSx,
  dialogContentSx,
} from '@/components/dialog'
import { DocumentAttachment } from '@/components/documents'
import { MathText } from '@/components/math'
import { WelcomeBanner } from '@/app/components/welcome-banner'
import { getStudentOverview } from '@/features/student-dashboard/student-dashboard.api'
import { studentScheduleStyles as s } from '@/features/student-schedule/student-schedule.styles'
import { useAuthStore } from '@/stores/authStore'
import {
  getAssignmentDetail,
  getClassAssignments,
  resolveAttachmentUrl,
  submitAssignment,
} from './assignments.api'
import { FileUploadPreviewGrid } from './FileUploadPreviewGrid'
import type { AssignmentItem, SubmissionAnswer } from './types'

const EMPTY_ASSIGNMENTS: AssignmentItem[] = []

function formatDate(value?: string) {
  if (!value) return 'Không giới hạn'
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value)
  )
}

function getAnswerValue(answers: SubmissionAnswer[], questionId: string) {
  return answers.find((answer) => answer.questionId === questionId)?.value
}

function isAssignmentOverdue(value?: string) {
  if (!value) return false
  const dueDate = new Date(value)
  if (Number.isNaN(dueDate.getTime())) return false
  return Date.now() > dueDate.getTime()
}

export function StudentAssignmentsPage() {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const [selected, setSelected] = useState<AssignmentItem | null>(null)
  const [answers, setAnswers] = useState<SubmissionAnswer[] | null>(null)
  const [contentText, setContentText] = useState<string | null>(null)
  const [files, setFiles] = useState<File[]>([])

  const overviewQuery = useQuery({
    queryKey: ['student', 'overview', user?.id],
    enabled: Boolean(user?.id),
    queryFn: getStudentOverview,
  })
  const classes = overviewQuery.data?.classes.items ?? []

  const assignmentsQuery = useQuery({
    queryKey: ['assignments', 'student', user?.id, classes.map((item) => item.id).join(',')],
    enabled: classes.length > 0,
    queryFn: async () => {
      const results = await Promise.all(
        classes.map((item) => getClassAssignments(item.id, item.name))
      )
      return results.flat().sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
    },
  })

  const detailQuery = useQuery({
    queryKey: ['assignments', selected?.id, 'detail'],
    enabled: Boolean(selected?.id),
    queryFn: () => getAssignmentDetail(selected?.id ?? '', selected?.className),
  })

  const assignment = detailQuery.data ?? selected
  const assignmentOverdue = isAssignmentOverdue(assignment?.dueDate)
  const effectiveAnswers = answers ?? assignment?.mySubmission?.answers ?? []
  const effectiveContentText = contentText ?? assignment?.mySubmission?.contentText ?? ''
  const assignments = assignmentsQuery.data ?? EMPTY_ASSIGNMENTS
  const summary = useMemo(
    () => ({
      total: assignments.length,
      pending: assignments.filter(
        (item) => !item.mySubmission && !isAssignmentOverdue(item.dueDate)
      ).length,
      overdue: assignments.filter(
        (item) => !item.mySubmission && isAssignmentOverdue(item.dueDate)
      ).length,
      submitted: assignments.filter(
        (item) => item.mySubmission && item.mySubmission.status !== 'graded'
      ).length,
      graded: assignments.filter((item) => item.mySubmission?.status === 'graded').length,
    }),
    [assignments]
  )

  const submitMutation = useMutation({
    mutationFn: () => {
      if (!assignment) throw new Error('Chưa chọn bài tập.')
      return submitAssignment({
        assignmentId: assignment.id,
        contentText: effectiveContentText,
        answers: effectiveAnswers,
        files,
        retainedAttachmentUrls: assignment.mySubmission?.attachmentUrls ?? [],
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['assignments'] })
      setSelected(null)
      setAnswers(null)
      setContentText(null)
      setFiles([])
    },
  })

  const setAnswer = (questionId: string, value: string | string[]) => {
    setAnswers((current) => {
      const source = current ?? assignment?.mySubmission?.answers ?? []
      const next = source.filter((answer) => answer.questionId !== questionId)
      return [...next, { questionId, value }]
    })
  }

  const openAssignment = (item: AssignmentItem) => {
    setSelected(item)
    setAnswers(null)
    setContentText(null)
    setFiles([])
  }

  const canSubmit = Boolean(
    assignment &&
      !assignmentOverdue &&
      (!assignment.mySubmission || assignment.mySubmission.canResubmit)
  )

  return (
    <Stack sx={s.page}>
      <WelcomeBanner user={user} />

      <Paper elevation={0} sx={s.hero}>
        <Box sx={s.heroContent}>
          <Box sx={s.updatedBox}>
            <AssignmentOutlined fontSize="small" />
            <Typography variant="caption" fontWeight={850}>
              {summary.pending} bài cần làm
            </Typography>
          </Box>
          <Typography variant="h3" fontWeight={950} sx={s.heroTitle}>
            Bài tập của tôi
          </Typography>
          <Typography variant="body1" sx={s.heroText}>
            Làm bài trực tuyến theo câu hỏi của giáo viên hoặc nộp ảnh, PDF, Word bài làm.
          </Typography>
        </Box>
      </Paper>

      <Box sx={s.metricGrid}>
        {[
          ['Tổng bài tập', summary.total, '#4F8EF7'],
          ['Cần nộp', summary.pending, '#F59E0B'],
          ['Quá hạn', summary.overdue, '#EF4444'],
          ['Đã nộp', summary.submitted, '#7C3AED'],
          ['Đã chấm', summary.graded, '#10B981'],
        ].map(([label, value, color]) => (
          <Paper key={String(label)} elevation={0} sx={s.metricCard(String(color))}>
            <Typography variant="body2" color="text.secondary" fontWeight={850}>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={950} mt={1}>
              {value}
            </Typography>
          </Paper>
        ))}
      </Box>

      <Paper elevation={0} sx={s.panel}>
        {overviewQuery.isLoading || assignmentsQuery.isLoading ? (
          <Stack alignItems="center" py={8}>
            <CircularProgress />
          </Stack>
        ) : assignments.length === 0 ? (
          <Box sx={s.emptyState}>
            <Typography fontWeight={900}>Chưa có bài tập nào</Typography>
          </Box>
        ) : (
          <Stack sx={s.sessionList}>
            {assignments.map((item) => {
              const isOverdue = isAssignmentOverdue(item.dueDate)
              const tone = item.mySubmission ? '#10B981' : isOverdue ? '#EF4444' : '#F59E0B'

              return (
                <Box key={item.id} sx={s.sessionCard(tone)}>
                  <Box sx={s.timeBox(tone)}>
                    <Typography variant="caption" fontWeight={950}>
                      {!item.mySubmission && isOverdue
                        ? 'Quá hạn'
                        : item.answersReleased
                          ? 'Đã mở đáp án'
                          : item.mySubmission?.canResubmit
                            ? 'Có thể làm lại'
                            : item.mySubmission
                              ? 'Đã nộp'
                              : 'Cần làm'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={850}>
                      {item.mySubmission?.score != null ? `${item.mySubmission.score} điểm` : ''}
                    </Typography>
                  </Box>
                  <Box minWidth={0}>
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      gap={1}
                      justifyContent="space-between"
                    >
                      <Typography
                        variant="subtitle1"
                        fontWeight={950}
                        sx={{ overflowWrap: 'anywhere' }}
                      >
                        {item.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={item.className || 'Lớp học'}
                        sx={s.statusChip(tone)}
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mt={0.75}>
                      Hạn nộp: {formatDate(item.dueDate)}
                    </Typography>
                    <Stack direction="row" spacing={1} mt={1.5} flexWrap="wrap" useFlexGap>
                      <Tooltip
                        title={
                          !item.mySubmission && isOverdue
                            ? 'Bài tập đã quá hạn nộp nên không thể làm bài.'
                            : ''
                        }
                      >
                        <span>
                          <Button
                            size="small"
                            variant="contained"
                            disabled={!item.mySubmission && isOverdue}
                            onClick={() => openAssignment(item)}
                          >
                            {!item.mySubmission && isOverdue
                              ? 'Quá hạn'
                              : item.mySubmission?.canResubmit
                                ? 'Làm lại'
                                : item.mySubmission
                                  ? 'Xem bài'
                                  : 'Làm bài'}
                          </Button>
                        </span>
                      </Tooltip>
                      {item.attachmentUrls.map((url, index) => (
                        <DocumentAttachment
                          key={url}
                          document={{
                            name: `Đề bài ${index + 1}`,
                            url: resolveAttachmentUrl(url),
                          }}
                          label={`Đề bài ${index + 1}`}
                        />
                      ))}
                    </Stack>
                  </Box>
                </Box>
              )
            })}
          </Stack>
        )}
      </Paper>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: appDialogPaperSx }}
      >
        <AppDialogHeader
          icon={<AssignmentTurnedInOutlined />}
          title={assignment?.title ?? 'Bài tập'}
          helper={`${assignment?.className || 'Lớp học'} · Hạn nộp: ${formatDate(assignment?.dueDate)}`}
          chipLabel={
            assignment && !assignment.mySubmission && assignmentOverdue
              ? 'Quá hạn'
              : assignment?.answersReleased
              ? 'Đã mở đáp án'
              : assignment?.mySubmission?.canResubmit
                ? 'Có thể làm lại'
                : assignment?.mySubmission
                  ? 'Đã nộp'
                  : 'Cần làm'
          }
          tone={assignment?.mySubmission ? 'success' : 'primary'}
          tooltip="Có thể trả lời câu hỏi trực tuyến hoặc nộp file bài làm nếu giáo viên yêu cầu."
          onClose={() => setSelected(null)}
        />
        <DialogContent dividers sx={dialogContentSx}>
          {!assignment || detailQuery.isLoading ? (
            <CircularProgress />
          ) : (
            <Stack spacing={2} mt={1}>
              {submitMutation.isError && (
                <Alert severity="error">
                  Không nộp được bài. Vui lòng kiểm tra thời hạn hoặc trạng thái mở đáp án.
                </Alert>
              )}
              {!assignment.mySubmission && assignmentOverdue && (
                <Alert severity="warning">
                  Bài tập đã quá hạn nộp nên bạn không thể làm bài hoặc nộp bài nữa.
                </Alert>
              )}
              <Typography component="div" variant="body2" color="text.secondary">
                <MathText text={assignment.description || 'Không có mô tả'} />
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {assignment.attachmentUrls.map((url, index) => (
                  <DocumentAttachment
                    key={url}
                    document={{ name: `Đề bài ${index + 1}`, url: resolveAttachmentUrl(url) }}
                    label={`Đề bài ${index + 1}`}
                  />
                ))}
              </Stack>

              {assignment.mySubmission && (
                <Stack spacing={1.5}>
                  {assignment.answersReleased && (
                    <Alert severity="success">
                      Giáo viên đã mở đáp án. Bạn có thể xem đáp án đúng và không thể làm lại bài
                      này nữa.
                    </Alert>
                  )}
                  {assignment.autoGrade &&
                    !assignment.scoreReleased &&
                    !assignment.answersReleased && (
                      <Alert severity="info">
                        Bài đã được hệ thống ghi nhận và chấm tự động. Điểm sẽ hiển thị sau hạn nộp{' '}
                        {formatDate(assignment.dueDate)}.
                      </Alert>
                    )}
                  <Alert
                    severity={assignment.mySubmission.status === 'graded' ? 'success' : 'info'}
                  >
                    Bạn đã nộp bài
                    {assignment.mySubmission.score != null
                      ? ` và được ${assignment.mySubmission.score} điểm.`
                      : '.'}
                    {assignment.mySubmission.feedback
                      ? ` Nhận xét: ${assignment.mySubmission.feedback}`
                      : ''}
                  </Alert>
                  {assignment.mySubmission.attachmentUrls.length > 0 && (
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {assignment.mySubmission.attachmentUrls.map((url, index) => (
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
                  )}
                  {assignment.mySubmission.feedbackAttachmentUrls.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" fontWeight={900} mb={1}>
                        Ảnh nhận xét của giáo viên
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {assignment.mySubmission.feedbackAttachmentUrls.map((url, index) => (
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
                    </Box>
                  )}
                </Stack>
              )}

              {assignment.questions.map((question, index) => {
                const currentValue = getAnswerValue(effectiveAnswers, question.id)
                return (
                  <Paper key={question.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                    <Typography component="div" fontWeight={950}>
                      Câu {index + 1}: <MathText text={question.prompt} />
                    </Typography>
                    {question.type === 'short_text' ? (
                      <TextField
                        fullWidth
                        multiline
                        minRows={2}
                        label="Câu trả lời"
                        sx={{ mt: 1.5 }}
                        value={typeof currentValue === 'string' ? currentValue : ''}
                        disabled={!canSubmit}
                        onChange={(event) => setAnswer(question.id, event.target.value)}
                        helperText="Nhập câu trả lời ngắn gọn, rõ ý."
                      />
                    ) : question.type === 'single_choice' ? (
                      <RadioGroup
                        value={typeof currentValue === 'string' ? currentValue : ''}
                        onChange={(event) => setAnswer(question.id, event.target.value)}
                      >
                        {question.options.map((option) => (
                          <FormControlLabel
                            key={option.id}
                            value={option.id}
                            control={<Radio />}
                            disabled={!canSubmit}
                            label={
                              <Stack direction="row" spacing={1} alignItems="center">
                                <MathText text={option.text} />
                                {assignment.answersReleased && option.isCorrect && (
                                  <Chip size="small" color="success" label="Đáp án đúng" />
                                )}
                              </Stack>
                            }
                          />
                        ))}
                      </RadioGroup>
                    ) : (
                      <Stack mt={1}>
                        {question.options.map((option) => {
                          const values = Array.isArray(currentValue) ? currentValue : []
                          return (
                            <FormControlLabel
                              key={option.id}
                              control={
                                <Checkbox
                                  checked={values.includes(option.id)}
                                  disabled={!canSubmit}
                                  onChange={(event) =>
                                    setAnswer(
                                      question.id,
                                      event.target.checked
                                        ? [...values, option.id]
                                        : values.filter((value) => value !== option.id)
                                    )
                                  }
                                />
                              }
                              label={
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <MathText text={option.text} />
                                  {assignment.answersReleased && option.isCorrect && (
                                    <Chip size="small" color="success" label="Đáp án đúng" />
                                  )}
                                </Stack>
                              }
                            />
                          )
                        })}
                      </Stack>
                    )}
                  </Paper>
                )
              })}
              <TextField
                label="Ghi chú bài làm"
                multiline
                minRows={3}
                value={effectiveContentText}
                disabled={!canSubmit}
                onChange={(event) => setContentText(event.target.value)}
                helperText="Có thể ghi thêm cách làm, lưu ý hoặc lời nhắn cho giáo viên."
              />
              {canSubmit && (
                <>
                  <Tooltip title="Chọn ảnh, PDF hoặc Word từ máy để nộp kèm bài làm">
                    <Button component="label" variant="outlined" startIcon={<AttachFileOutlined />}>
                      Upload ảnh/PDF/Word bài làm
                      <Box
                        component="input"
                        type="file"
                        multiple
                        accept="image/*,application/pdf,.doc,.docx"
                        sx={{ display: 'none' }}
                        onChange={(event) => {
                          const selectedFiles = Array.from(event.target.files ?? [])
                          setFiles((current) => [...current, ...selectedFiles])
                          event.currentTarget.value = ''
                        }}
                      />
                    </Button>
                  </Tooltip>
                  <FileUploadPreviewGrid
                    files={files}
                    onRemove={(index) =>
                      setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))
                    }
                  />
                </>
              )}
            </Stack>
          )}
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setSelected(null)}>Đóng</Button>
          {assignment && canSubmit && (
            <Tooltip title="Gửi bài làm cho giáo viên">
              <span>
                <Button
                  variant="contained"
                  disabled={submitMutation.isPending}
                  onClick={() => submitMutation.mutate()}
                >
                  {assignment.mySubmission ? 'Nộp lại' : 'Nộp bài'}
                </Button>
              </span>
            </Tooltip>
          )}
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
