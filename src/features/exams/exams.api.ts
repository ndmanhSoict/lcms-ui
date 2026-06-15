import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  AttemptStatus,
  ExamAnswer,
  ExamAnswerResult,
  ExamAttempt,
  ExamFormValues,
  ExamItem,
  ExamOption,
  ExamQuestion,
  ExamQuestionType,
  ExamStatus,
  ExamSubmissionRow,
  ExamTargetType,
  TrueFalseStatement,
} from './types'

type RawRecord = Record<string, unknown>

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function record(value: unknown): RawRecord {
  return isRecord(value) ? value : {}
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function nullableNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function boolValue(value: unknown, fallback = false) {
  return typeof value === 'boolean' ? value : fallback
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeQuestionType(value: unknown): ExamQuestionType {
  const raw = firstText(value)
  if (raw === 'true_false') return 'true_false'
  if (raw === 'short_answer' || raw === 'fill_blank') return 'short_answer'
  return 'multiple_choice'
}

function normalizeOptions(value: unknown): ExamOption[] {
  return arrayValue(value as RawRecord[] | undefined).map((option, index) => ({
    key: firstText(option.key) || String.fromCharCode(65 + index),
    content: firstText(option.content),
  }))
}

function normalizeStatements(options: ExamOption[], correctAnswer: unknown): TrueFalseStatement[] {
  const answerMap = record(correctAnswer)
  return options.map((option) => ({
    ...option,
    answer: boolValue(answerMap[option.key]),
  }))
}

function normalizeQuestion(item: RawRecord): ExamQuestion {
  const questionType = normalizeQuestionType(item.questionType ?? item.question_type)
  const options = normalizeOptions(item.options)
  const correctAnswer = item.correctAnswer ?? item.correct_answer

  return {
    id: firstText(item.questionId, item.question_id, item.id, item._id),
    questionType,
    content: firstText(item.content),
    imageUrl: firstText(item.imageUrl, item.image_url),
    options,
    statements: questionType === 'true_false' ? normalizeStatements(options, correctAnswer) : [],
    correctAnswer,
    score: numberValue(item.score, 1),
    order: numberValue(item.order),
  }
}

function normalizeAttemptSummary(item: RawRecord | null | undefined) {
  if (!item) return null
  return {
    id: firstText(item.id, item._id),
    status: (firstText(item.status) || 'in_progress') as AttemptStatus,
    startedAt: firstText(item.startedAt, item.started_at),
    submittedAt: firstText(item.submittedAt, item.submitted_at),
    resultVisible: boolValue(item.resultVisible ?? item.result_visible),
    score: nullableNumber(item.score),
    totalScore: nullableNumber(item.totalScore ?? item.total_score),
  }
}

function normalizeExam(item: RawRecord): ExamItem {
  const classInfo = record(item.class)
  return {
    id: firstText(item.id, item._id),
    classId: firstText(item.classId, item.class_id, classInfo.id, classInfo._id),
    className: firstText(classInfo.name, item.className, item.class_name) || 'Lớp học',
    classCode: firstText(classInfo.class_code, classInfo.classCode),
    subjectName: firstText(classInfo.subject_name, classInfo.subjectName),
    targetType: (firstText(item.targetType, item.target_type) || 'class') as ExamTargetType,
    title: firstText(item.title) || 'Đề thi',
    description: firstText(item.description),
    durationMinutes: numberValue(item.durationMinutes ?? item.duration_minutes, 45),
    totalScore: numberValue(item.totalScore ?? item.total_score),
    passingScore: nullableNumber(item.passingScore ?? item.passing_score),
    availableFrom: firstText(item.availableFrom, item.available_from),
    availableTo: firstText(item.availableTo, item.available_to),
    status: (firstText(item.status) || 'draft') as ExamStatus,
    resultPublished: boolValue(item.resultPublished ?? item.result_published),
    resultPublishedAt: firstText(item.resultPublishedAt, item.result_published_at),
    attemptCount: numberValue(item.attemptCount ?? item.attempt_count),
    questionCount: numberValue(item.questionCount ?? item.question_count),
    questions: arrayValue(item.questions as RawRecord[] | undefined).map(normalizeQuestion),
    isOpen: boolValue(item.isOpen ?? item.is_open),
    myAttempt: normalizeAttemptSummary(record(item.myAttempt ?? item.my_attempt)),
  }
}

function normalizeAnswer(item: RawRecord): ExamAnswer {
  return {
    questionId: firstText(item.questionId, item.question_id),
    answer: item.answer,
    isFlagged: boolValue(item.isFlagged ?? item.is_flagged),
  }
}

function normalizeAnswerResult(item: RawRecord): ExamAnswerResult {
  return {
    questionId: firstText(item.questionId, item.question_id),
    questionType: normalizeQuestionType(item.questionType ?? item.question_type),
    studentAnswer: item.studentAnswer ?? item.student_answer,
    correctAnswer: item.correctAnswer ?? item.correct_answer,
    isCorrect: boolValue(item.isCorrect ?? item.is_correct),
    scoreEarned: numberValue(item.scoreEarned ?? item.score_earned),
  }
}

function normalizeAttempt(item: RawRecord): ExamAttempt {
  return {
    id: firstText(item.id, item._id),
    examId: firstText(item.examId, item.exam_id),
    studentId: firstText(item.studentId, item.student_id),
    classId: firstText(item.classId, item.class_id),
    status: (firstText(item.status) || 'in_progress') as AttemptStatus,
    startedAt: firstText(item.startedAt, item.started_at),
    submittedAt: firstText(item.submittedAt, item.submitted_at),
    draftExpiresAt: firstText(item.draftExpiresAt, item.draft_expires_at),
    timeRemainingSeconds: numberValue(item.timeRemainingSeconds ?? item.time_remaining_seconds),
    answers: arrayValue(item.answers as RawRecord[] | undefined).map(normalizeAnswer),
    lastSavedAt: firstText(item.lastSavedAt, item.last_saved_at),
    resultVisible: boolValue(item.resultVisible ?? item.result_visible),
    score: nullableNumber(item.score),
    totalScore: nullableNumber(item.totalScore ?? item.total_score),
    autoScore: nullableNumber(item.autoScore ?? item.auto_score),
    answerResults: arrayValue(item.answerResults ?? item.answer_results as RawRecord[] | undefined).map(
      normalizeAnswerResult,
    ),
    exam: normalizeExam(record(item.exam)),
  }
}

function normalizeSubmission(item: RawRecord): ExamSubmissionRow {
  const student = record(item.student)
  return {
    id: firstText(item.id, item._id),
    studentName: firstText(student.full_name, student.fullName) || 'Học sinh',
    studentCode: firstText(student.user_code, student.userCode),
    studentEmail: firstText(student.email),
    status: (firstText(item.status) || 'in_progress') as AttemptStatus,
    startedAt: firstText(item.startedAt, item.started_at),
    submittedAt: firstText(item.submittedAt, item.submitted_at),
    score: nullableNumber(item.score),
    totalScore: nullableNumber(item.totalScore ?? item.total_score),
    tabSwitchCount: numberValue(item.tabSwitchCount ?? item.tab_switch_count),
  }
}

function toIsoLocal(value: string) {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

function toQuestionPayload(question: ExamQuestion) {
  return {
    question_type: question.questionType,
    content: question.content.trim(),
    image_url: question.imageUrl || undefined,
    options:
      question.questionType === 'multiple_choice'
        ? question.options.map((option) => ({ key: option.key, content: option.content }))
        : undefined,
    statements:
      question.questionType === 'true_false'
        ? question.statements.map((statement) => ({
            key: statement.key,
            content: statement.content,
            answer: statement.answer,
          }))
        : undefined,
    correct_answer:
      question.questionType === 'true_false'
        ? undefined
        : question.questionType === 'short_answer'
          ? String(question.correctAnswer || '')
              .split(';')
              .map((item) => item.trim())
              .filter(Boolean)
          : String(question.correctAnswer || '').trim(),
    score: question.score,
  }
}

function toExamPayload(values: ExamFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim(),
    target_type: values.targetType,
    duration_minutes: Number(values.durationMinutes || 45),
    passing_score: values.passingScore ? Number(values.passingScore) : undefined,
    available_from: toIsoLocal(values.availableFrom),
    available_to: toIsoLocal(values.availableTo),
    shuffle_questions: values.shuffleQuestions,
    shuffle_options: values.shuffleOptions,
    questions: values.questions.map(toQuestionPayload),
  }
}

export async function getTeacherExams() {
  const { data } = await api.get<ApiResponse<RawRecord[]>>('/teacher/exams')
  return (data.data ?? []).map(normalizeExam)
}

export async function createExam(values: ExamFormValues) {
  const { data } = await api.post<ApiResponse<RawRecord>>(
    `/classes/${values.classId}/exams`,
    toExamPayload(values),
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được đề thi.')
  return normalizeExam(data.data)
}

export async function updateExam(examId: string, values: ExamFormValues) {
  const { data } = await api.patch<ApiResponse<RawRecord>>(`/exams/${examId}`, toExamPayload(values))
  if (!data.data) throw new Error(data.message || 'Không cập nhật được đề thi.')
  return normalizeExam(data.data)
}

export async function publishExam(examId: string) {
  const { data } = await api.patch<ApiResponse<RawRecord>>(`/exams/${examId}/publish`)
  if (!data.data) throw new Error(data.message || 'Không công bố được đề thi.')
  return normalizeExam(data.data)
}

export async function publishExamResults(examId: string) {
  const { data } = await api.patch<ApiResponse<RawRecord>>(`/exams/${examId}/results/publish`)
  if (!data.data) throw new Error(data.message || 'Không công bố được kết quả.')
  return normalizeExam(data.data)
}

export async function getExamAttempts(examId: string) {
  const { data } = await api.get<ApiResponse<RawRecord[]>>(`/exams/${examId}/attempts`)
  return (data.data ?? []).map(normalizeSubmission)
}

export async function getStudentExams() {
  const { data } = await api.get<ApiResponse<RawRecord[]>>('/student/exams')
  return (data.data ?? []).map(normalizeExam)
}

export async function startExamAttempt(examId: string) {
  const { data } = await api.post<ApiResponse<RawRecord>>(`/exams/${examId}/attempts/start`)
  if (!data.data) throw new Error(data.message || 'Không bắt đầu được bài thi.')
  return normalizeAttempt(data.data)
}

export async function getExamAttempt(attemptId: string) {
  const { data } = await api.get<ApiResponse<RawRecord>>(`/exam-attempts/${attemptId}`)
  if (!data.data) throw new Error(data.message || 'Không lấy được bài làm.')
  return normalizeAttempt(data.data)
}

export async function saveExamDraft(attemptId: string, answers: ExamAnswer[]) {
  const { data } = await api.patch<ApiResponse<RawRecord>>(`/exam-attempts/${attemptId}/draft`, {
    answers: answers.map((answer) => ({
      question_id: answer.questionId,
      answer: answer.answer,
      is_flagged: answer.isFlagged ?? false,
    })),
  })
  if (!data.data) throw new Error(data.message || 'Không lưu được nháp bài làm.')
  return normalizeAttempt(data.data)
}

export async function submitExamAttempt(attemptId: string, answers: ExamAnswer[]) {
  const { data } = await api.post<ApiResponse<RawRecord>>(`/exam-attempts/${attemptId}/submit`, {
    answers: answers.map((answer) => ({
      question_id: answer.questionId,
      answer: answer.answer,
      is_flagged: answer.isFlagged ?? false,
    })),
  })
  if (!data.data) throw new Error(data.message || 'Không nộp được bài thi.')
  return normalizeAttempt(data.data)
}

export async function getExamResult(attemptId: string) {
  const { data } = await api.get<ApiResponse<RawRecord>>(`/exam-attempts/${attemptId}/result`)
  if (!data.data) throw new Error(data.message || 'Giáo viên chưa công bố kết quả.')
  return normalizeAttempt(data.data)
}
