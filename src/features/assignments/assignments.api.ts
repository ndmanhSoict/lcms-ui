import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  AssignmentFormValues,
  AssignmentItem,
  AssignmentQuestion,
  AssignmentSubmission,
  SubmissionAnswer,
} from './types'

type RawRecord = Record<string, unknown>

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: {
    total?: number
    page?: number
    limit?: number
    total_pages?: number
  }
}

interface AssignmentDto {
  _id?: string
  id?: string
  class_id?: string
  classId?: string
  class?: RawRecord
  title?: string
  description?: string | null
  attachment_urls?: string[]
  attachmentUrls?: string[]
  questions?: RawRecord[]
  due_date?: string
  dueDate?: string
  max_score?: number | null
  maxScore?: number | null
  auto_grade?: boolean
  autoGrade?: boolean
  release_score_after_due_date?: boolean
  releaseScoreAfterDueDate?: boolean
  score_released?: boolean
  scoreReleased?: boolean
  answers_released?: boolean
  answersReleased?: boolean
  answers_released_at?: string
  answersReleasedAt?: string
  status?: string
  submission_count?: number
  submissionCount?: number
  graded_count?: number
  gradedCount?: number
  my_submission?: RawRecord | null
  mySubmission?: RawRecord | null
}

interface SubmissionDto {
  _id?: string
  id?: string
  student?: RawRecord
  student_id?: string
  studentId?: string
  status?: string
  content_text?: string | null
  contentText?: string | null
  attachment_urls?: string[]
  attachmentUrls?: string[]
  answers?: RawRecord[]
  submitted_at?: string
  submittedAt?: string
  is_late?: boolean
  isLate?: boolean
  score?: number | null
  max_score?: number | null
  maxScore?: number | null
  feedback?: string | null
  feedback_attachment_urls?: string[]
  feedbackAttachmentUrls?: string[]
  graded_at?: string
  gradedAt?: string
  resubmit_count?: number
  resubmitCount?: number
  can_resubmit?: boolean
  canResubmit?: boolean
}

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function record(value: unknown): RawRecord {
  return isRecord(value) ? value : {}
}

function text(value: unknown): string {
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

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

function normalizeAnswer(item: RawRecord): SubmissionAnswer {
  return {
    questionId: firstText(item.questionId, item.question_id),
    value: Array.isArray(item.value) ? item.value.map(String) : firstText(item.value),
    score: nullableNumber(item.score),
    isCorrect:
      typeof item.isCorrect === 'boolean'
        ? item.isCorrect
        : typeof item.is_correct === 'boolean'
          ? item.is_correct
          : null,
  }
}

function normalizeQuestion(item: RawRecord): AssignmentQuestion {
  return {
    id: firstText(item.id, item._id),
    prompt: firstText(item.prompt, item.question),
    type:
      firstText(item.type) === 'multiple_choice'
        ? 'multiple_choice'
        : firstText(item.type) === 'short_text'
          ? 'short_text'
          : 'single_choice',
    points: nullableNumber(item.points) ?? undefined,
    options: (Array.isArray(item.options) ? item.options : []).map((option, index) => {
      const raw = record(option)
      return {
        id: firstText(raw.id) || `option_${index + 1}`,
        text: firstText(raw.text),
        isCorrect: typeof raw.isCorrect === 'boolean' ? raw.isCorrect : raw.is_correct === true,
      }
    }),
  }
}

function normalizeSubmission(item: RawRecord | null | undefined): AssignmentSubmission | null {
  if (!item) return null
  const student = record(item.student)

  return {
    id: firstText(item.id, item._id),
    studentId: firstText(item.studentId, item.student_id, student.id, student._id),
    studentName: firstText(
      item.studentName,
      item.student_name,
      student.full_name,
      student.fullName
    ),
    studentCode: firstText(
      item.studentCode,
      item.student_code,
      student.user_code,
      student.userCode
    ),
    status: firstText(item.status) || 'submitted',
    contentText: firstText(item.contentText, item.content_text),
    attachmentUrls: stringArray(item.attachmentUrls ?? item.attachment_urls),
    answers: (Array.isArray(item.answers) ? item.answers : []).map((answer) =>
      normalizeAnswer(record(answer))
    ),
    submittedAt: firstText(item.submittedAt, item.submitted_at),
    isLate: item.isLate === true || item.is_late === true,
    score: nullableNumber(item.score),
    maxScore: nullableNumber(item.maxScore ?? item.max_score),
    feedback: firstText(item.feedback),
    feedbackAttachmentUrls: stringArray(
      item.feedbackAttachmentUrls ?? item.feedback_attachment_urls
    ),
    gradedAt: firstText(item.gradedAt, item.graded_at),
    resubmitCount: numberValue(item.resubmitCount ?? item.resubmit_count),
    canResubmit: item.canResubmit === true || item.can_resubmit === true,
  }
}

function normalizeAssignment(item: AssignmentDto, className?: string): AssignmentItem {
  const classInfo = record(item.class)
  return {
    id: firstText(item.id, item._id),
    classId: firstText(item.classId, item.class_id, classInfo.id, classInfo._id),
    className: className || firstText(classInfo.name, classInfo.classCode, classInfo.class_code),
    title: firstText(item.title) || 'Bài tập',
    description: firstText(item.description),
    attachmentUrls: stringArray(item.attachmentUrls ?? item.attachment_urls),
    questions: (Array.isArray(item.questions) ? item.questions : []).map((question) =>
      normalizeQuestion(record(question))
    ),
    dueDate: firstText(item.dueDate, item.due_date),
    maxScore: nullableNumber(item.maxScore ?? item.max_score),
    autoGrade: item.autoGrade === true || item.auto_grade === true,
    releaseScoreAfterDueDate:
      item.releaseScoreAfterDueDate === true || item.release_score_after_due_date === true,
    scoreReleased: item.scoreReleased !== false && item.score_released !== false,
    answersReleased: item.answersReleased === true || item.answers_released === true,
    answersReleasedAt: firstText(item.answersReleasedAt, item.answers_released_at),
    status: firstText(item.status) || 'active',
    submissionCount: numberValue(item.submissionCount ?? item.submission_count),
    gradedCount: numberValue(item.gradedCount ?? item.graded_count),
    mySubmission: isRecord(item.mySubmission ?? item.my_submission)
      ? normalizeSubmission(record(item.mySubmission ?? item.my_submission))
      : null,
  }
}

function appendAssignmentForm(formData: FormData, values: AssignmentFormValues) {
  formData.append('title', values.title.trim())
  formData.append('description', values.description.trim())
  if (values.dueDate) formData.append('due_date', new Date(values.dueDate).toISOString())
  if (values.maxScore) formData.append('max_score', String(Number(values.maxScore)))
  formData.append('auto_grade', String(values.autoGrade))
  formData.append('release_score_after_due_date', String(values.autoGrade))
  formData.append('assignment_type', 'homework')
  formData.append('questions', JSON.stringify(values.questions))
  formData.append(
    'submission_config',
    JSON.stringify({
      allow_late: false,
      allow_text: true,
      allow_file: true,
      max_file_size_mb: 10,
    })
  )
  values.files.forEach((file) => formData.append('attachments', file))
}

export async function getClassAssignments(
  classId: string,
  className?: string,
  options: { includeAllStatuses?: boolean } = {}
) {
  const { data } = await api.get<ListResponse<AssignmentDto>>(`/classes/${classId}/assignments`, {
    params: {
      page: 1,
      limit: 100,
      ...(options.includeAllStatuses ? {} : { status: 'active' }),
    },
  })
  return (data.data ?? []).map((item) => normalizeAssignment(item, className))
}

export async function getAssignmentDetail(assignmentId: string, className?: string) {
  const { data } = await api.get<ApiResponse<AssignmentDto>>(`/assignments/${assignmentId}`)
  if (!data.data) throw new Error(data.message || 'Không tìm thấy bài tập.')
  return normalizeAssignment(data.data, className)
}

export async function createAssignment(values: AssignmentFormValues) {
  const formData = new FormData()
  appendAssignmentForm(formData, values)
  const { data } = await api.post<ApiResponse<AssignmentDto>>(
    `/classes/${values.classId}/assignments`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được bài tập.')
  return normalizeAssignment(data.data)
}

export async function submitAssignment(params: {
  assignmentId: string
  contentText: string
  answers: SubmissionAnswer[]
  files: File[]
  retainedAttachmentUrls?: string[]
}) {
  const formData = new FormData()
  formData.append('content_text', params.contentText)
  formData.append('answers', JSON.stringify(params.answers))
  formData.append('attachment_urls', JSON.stringify(params.retainedAttachmentUrls ?? []))
  params.files.forEach((file) => formData.append('attachments', file))

  const { data } = await api.post<ApiResponse<SubmissionDto>>(
    `/assignments/${params.assignmentId}/submissions`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } }
  )
  if (!data.data) throw new Error(data.message || 'Không nộp được bài.')
  return normalizeSubmission(data.data as RawRecord)
}

export async function getAssignmentSubmissions(assignmentId: string) {
  const { data } = await api.get<ListResponse<SubmissionDto>>(
    `/assignments/${assignmentId}/submissions`
  )
  return (data.data ?? [])
    .map((item) => normalizeSubmission(item as RawRecord))
    .filter(Boolean) as AssignmentSubmission[]
}

export async function gradeSubmission(params: {
  submissionId: string
  score: number
  feedback: string
  feedbackImages: File[]
}) {
  const formData = new FormData()
  formData.append('score', String(params.score))
  formData.append('feedback', params.feedback)
  params.feedbackImages.forEach((file) => formData.append('feedback_images', file))
  await api.patch<ApiResponse>(`/submissions/${params.submissionId}/grade`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export async function releaseAssignmentAnswers(assignmentId: string) {
  const { data } = await api.patch<ApiResponse<AssignmentDto>>(
    `/assignments/${assignmentId}/release-answers`
  )
  return data.data ? normalizeAssignment(data.data) : null
}

export function resolveAttachmentUrl(url: string) {
  if (!url) return '#'
  if (/^https?:\/\//i.test(url)) return url
  const origin = ((import.meta.env.VITE_API_URL as string | undefined) ?? '').replace('/api/v1', '')
  return `${origin}${url}`
}
