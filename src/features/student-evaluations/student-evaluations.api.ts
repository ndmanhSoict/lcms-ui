import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  EvaluationClass,
  EvaluationCriteria,
  EvaluationFormValues,
  EvaluationPerson,
  EvaluationPeriodType,
  EvaluationSession,
  StudentEvaluation,
} from './types'

type RawRecord = Record<string, unknown>

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: Record<string, unknown>
}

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

function numberOrNull(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value : []
}

function idOf(value: unknown) {
  if (typeof value === 'string') return value
  const raw = record(value)
  return firstText(raw._id, raw.id)
}

function formNumber(value: string) {
  const normalized = value.trim()
  return normalized ? Number(normalized) : undefined
}

function normalizePerson(value: unknown): EvaluationPerson | undefined {
  if (!isRecord(value)) return undefined
  return {
    id: firstText(value._id, value.id),
    fullName: firstText(value.fullName, value.full_name) || 'Học sinh',
    userCode: firstText(value.userCode, value.user_code),
    email: firstText(value.email),
  }
}

function normalizeClass(value: unknown): EvaluationClass | undefined {
  if (!isRecord(value)) return undefined
  const subject = record(value.subject)
  return {
    id: firstText(value._id, value.id),
    name: firstText(value.name, value.className, value.class_name) || 'Lớp học',
    code: firstText(value.classCode, value.class_code, value.code),
    subjectName: firstText(subject.name, value.subjectName, value.subject_name) || 'Môn học',
  }
}

function normalizeSession(value: unknown): EvaluationSession | undefined {
  if (!isRecord(value)) return undefined
  return {
    id: firstText(value._id, value.id),
    sessionDate: firstText(value.sessionDate, value.session_date),
    startTime: firstText(value.startTime, value.start_time),
    endTime: firstText(value.endTime, value.end_time),
    roomCode: firstText(value.roomCode, value.room_code),
  }
}

function normalizeCriteria(value: unknown, index: number): EvaluationCriteria {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id) || `criteria_${index}`,
    label: firstText(raw.label),
    score: String(raw.score ?? ''),
    maxScore: String(raw.maxScore ?? raw.max_score ?? ''),
    comment: firstText(raw.comment),
  }
}

function normalizeEvaluation(value: unknown): StudentEvaluation {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id),
    studentId: idOf(raw.studentId ?? raw.student_id),
    student: normalizePerson(raw.studentId ?? raw.student_id ?? raw.student),
    classId: idOf(raw.classId ?? raw.class_id),
    classInfo: normalizeClass(raw.classId ?? raw.class_id ?? raw.class),
    session: normalizeSession(raw.sessionId ?? raw.session_id ?? raw.session),
    periodType: (firstText(raw.periodType, raw.period_type) || 'monthly') as EvaluationPeriodType,
    periodLabel: firstText(raw.periodLabel, raw.period_label),
    month: firstText(raw.month),
    title: firstText(raw.title) || 'Phiếu đánh giá',
    content: firstText(raw.content),
    strengths: firstText(raw.strengths),
    improvements: firstText(raw.improvements),
    recommendations: firstText(raw.recommendations),
    attitudeScore: numberOrNull(raw.attitudeScore ?? raw.attitude_score),
    studyScore: numberOrNull(raw.studyScore ?? raw.study_score),
    homeworkScore: numberOrNull(raw.homeworkScore ?? raw.homework_score),
    criteria: arrayValue(raw.criteria).map(normalizeCriteria),
    status: firstText(raw.status) || 'published',
    publishedAt: firstText(raw.publishedAt, raw.published_at),
    createdAt: firstText(raw.createdAt, raw.created_at),
  }
}

function toPayload(values: EvaluationFormValues) {
  return {
    student_id: values.studentId,
    class_id: values.classId,
    session_id: values.periodType === 'session' ? values.sessionId || undefined : undefined,
    period_type: values.periodType,
    period_label: values.periodLabel.trim() || undefined,
    month: values.periodType === 'monthly' ? values.month || undefined : undefined,
    title: values.title.trim(),
    content: values.content.trim(),
    strengths: values.strengths.trim() || undefined,
    improvements: values.improvements.trim() || undefined,
    recommendations: values.recommendations.trim() || undefined,
    attitude_score: formNumber(values.attitudeScore),
    study_score: formNumber(values.studyScore),
    homework_score: formNumber(values.homeworkScore),
    criteria: values.criteria
      .filter((item) => item.label.trim())
      .map((item) => ({
        label: item.label.trim(),
        score: formNumber(item.score),
        max_score: formNumber(item.maxScore),
        comment: item.comment.trim() || undefined,
      })),
    publish: true,
  }
}

export async function createStudentEvaluation(values: EvaluationFormValues) {
  const { data } = await api.post<ApiResponse<unknown>>('/evaluations', toPayload(values))
  if (!data.data) throw new Error(data.message || 'Không tạo được phiếu đánh giá.')
  return normalizeEvaluation(data.data)
}

export async function getClassEvaluations(params: {
  classId: string
  studentId?: string
  periodType?: EvaluationPeriodType
}) {
  const { data } = await api.get<ListResponse<unknown>>(`/classes/${params.classId}/evaluations`, {
    params: {
      student_id: params.studentId || undefined,
      period_type: params.periodType || undefined,
    },
  })
  return (data.data ?? []).map(normalizeEvaluation)
}

export async function getStudentEvaluations(params: {
  studentId: string
  classId?: string
  periodType?: EvaluationPeriodType
}) {
  const { data } = await api.get<ListResponse<unknown>>(`/students/${params.studentId}/evaluations`, {
    params: {
      class_id: params.classId || undefined,
      period_type: params.periodType || undefined,
    },
  })
  return (data.data ?? []).map(normalizeEvaluation)
}
