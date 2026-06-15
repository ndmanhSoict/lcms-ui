import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  AttendanceSummary,
  GradebookFormValues,
  GradebookPerson,
  GradebookRecord,
  HomeworkScore,
  MonthlyComment,
  SessionComment,
  TestScore,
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

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function nullableNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value : []
}

function isoDateTime(value: string) {
  return value ? new Date(value).toISOString() : undefined
}

function formNumber(value: string) {
  const normalized = value.trim()
  return normalized ? Number(normalized) : undefined
}

function idOf(value: unknown) {
  if (typeof value === 'string') return value
  const raw = record(value)
  return firstText(raw._id, raw.id)
}

function normalizePerson(value: unknown): GradebookPerson | undefined {
  if (!isRecord(value)) return undefined
  return {
    id: firstText(value._id, value.id),
    fullName: firstText(value.fullName, value.full_name) || 'Học sinh',
    userCode: firstText(value.userCode, value.user_code),
    email: firstText(value.email),
  }
}

function normalizeAttendance(value: unknown): AttendanceSummary {
  const raw = record(value)
  return {
    totalSessions: numberValue(raw.totalSessions ?? raw.total_sessions),
    presentCount: numberValue(raw.presentCount ?? raw.present_count),
    absentCount: numberValue(raw.absentCount ?? raw.absent_count),
    attendanceRate: numberValue(raw.attendanceRate ?? raw.attendance_rate),
    note: firstText(raw.note),
  }
}

function normalizeHomework(value: unknown, index: number): HomeworkScore {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id) || `homework_${index + 1}`,
    assignmentId: firstText(raw.assignmentId, raw.assignment_id),
    title: firstText(raw.title) || `Bài tập ${index + 1}`,
    score: String(raw.score ?? ''),
    maxScore: String(raw.maxScore ?? raw.max_score ?? ''),
    weight: String(raw.weight ?? ''),
    dueDate: firstText(raw.dueDate, raw.due_date),
    submittedAt: firstText(raw.submittedAt, raw.submitted_at),
    feedback: firstText(raw.feedback),
  }
}

function normalizeTest(value: unknown, index: number): TestScore {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id) || `test_${index + 1}`,
    examId: firstText(raw.examId, raw.exam_id),
    title: firstText(raw.title) || `Bài kiểm tra ${index + 1}`,
    score: String(raw.score ?? ''),
    totalScore: String(raw.totalScore ?? raw.total_score ?? ''),
    weight: String(raw.weight ?? ''),
    testDate: firstText(raw.testDate, raw.test_date, raw.examDate, raw.exam_date),
    note: firstText(raw.note),
  }
}

function normalizeSessionComment(value: unknown, index: number): SessionComment {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id) || `session_comment_${index + 1}`,
    sessionId: firstText(raw.sessionId, raw.session_id),
    sessionDate: firstText(raw.sessionDate, raw.session_date),
    topic: firstText(raw.topic),
    attendanceStatus: firstText(raw.attendanceStatus, raw.attendance_status),
    attitudeScore: String(raw.attitudeScore ?? raw.attitude_score ?? ''),
    comment: firstText(raw.comment),
  }
}

function normalizeMonthlyComment(value: unknown, index: number): MonthlyComment {
  const raw = record(value)
  return {
    id: firstText(raw._id, raw.id) || `month_comment_${index + 1}`,
    month: firstText(raw.month),
    comment: firstText(raw.comment),
    strengths: firstText(raw.strengths),
    improvements: firstText(raw.improvements),
  }
}

function normalizeGradebook(value: unknown): GradebookRecord {
  const raw = record(value)
  const classInfo = record(raw.classId ?? raw.class_id)
  const teacher = record(raw.teacherId ?? raw.teacher_id)
  const subject = record(classInfo.subject)
  const homeworkScores = arrayValue(raw.homeworkScores ?? raw.homework_scores).map(normalizeHomework)
  const testScores = arrayValue(raw.testScores ?? raw.test_scores).map(normalizeTest)
  const examScores = arrayValue(raw.examScores ?? raw.exam_scores).map(normalizeTest)

  return {
    id: firstText(raw._id, raw.id),
    studentId: idOf(raw.studentId ?? raw.student_id),
    student: normalizePerson(raw.studentId ?? raw.student_id ?? raw.student),
    classId: idOf(raw.classId ?? raw.class_id),
    className: firstText(classInfo.name, raw.className, raw.class_name) || 'Lớp học',
    classCode: firstText(classInfo.classCode, classInfo.class_code),
    subjectName:
      firstText(subject.name, classInfo.subjectName, classInfo.subject_name, raw.subjectName, raw.subject_name) ||
      'Môn học',
    teacherName: firstText(teacher.fullName, teacher.full_name) || 'Giáo viên',
    academicPeriod: firstText(raw.academicPeriod, raw.academic_period),
    attendanceSummary: normalizeAttendance(raw.attendanceSummary ?? raw.attendance_summary),
    homeworkScores,
    assignmentAvg: nullableNumber(raw.assignmentAvg ?? raw.assignment_avg),
    testScores,
    examScores,
    finalScore: nullableNumber(raw.finalScore ?? raw.final_score),
    regularComment: firstText(raw.regularComment, raw.regular_comment),
    teacherComment: firstText(raw.teacherComment, raw.teacher_comment),
    courseComment: firstText(raw.courseComment, raw.course_comment),
    sessionComments: arrayValue(raw.sessionComments ?? raw.session_comments).map(normalizeSessionComment),
    monthlyComments: arrayValue(raw.monthlyComments ?? raw.monthly_comments).map(normalizeMonthlyComment),
    status: firstText(raw.status) || 'draft',
    publishedAt: firstText(raw.publishedAt, raw.published_at),
    updatedAt: firstText(raw.updatedAt, raw.updated_at),
  }
}

function toPayload(values: GradebookFormValues) {
  return {
    student_id: values.studentId,
    class_id: values.classId,
    academic_period: values.academicPeriod.trim(),
    attendance_summary: {
      total_sessions: values.attendanceSummary.totalSessions,
      present_count: values.attendanceSummary.presentCount,
      absent_count: values.attendanceSummary.absentCount,
      attendance_rate: values.attendanceSummary.attendanceRate,
      note: values.attendanceSummary.note.trim() || undefined,
    },
    homework_scores: values.homeworkScores
      .filter((item) => item.title.trim())
      .map((item) => ({
        assignment_id: item.assignmentId || undefined,
        title: item.title.trim(),
        score: formNumber(item.score),
        max_score: formNumber(item.maxScore),
        weight: formNumber(item.weight),
        due_date: isoDateTime(item.dueDate),
        submitted_at: isoDateTime(item.submittedAt),
        feedback: item.feedback.trim() || undefined,
      })),
    test_scores: values.testScores
      .filter((item) => item.title.trim() && item.score.trim() && item.totalScore.trim())
      .map((item) => ({
        exam_id: item.examId || undefined,
        title: item.title.trim(),
        score: Number(item.score),
        total_score: Number(item.totalScore),
        weight: formNumber(item.weight),
        test_date: isoDateTime(item.testDate),
        note: item.note.trim() || undefined,
      })),
    regular_comment: values.regularComment.trim() || undefined,
    teacher_comment: values.teacherComment.trim() || undefined,
    course_comment: values.courseComment.trim() || undefined,
    session_comments: values.sessionComments
      .filter((item) => item.sessionDate && item.comment.trim())
      .map((item) => ({
        session_id: item.sessionId || undefined,
        session_date: isoDateTime(item.sessionDate),
        topic: item.topic.trim() || undefined,
        attendance_status: item.attendanceStatus.trim() || undefined,
        attitude_score: formNumber(item.attitudeScore),
        comment: item.comment.trim(),
      })),
    monthly_comments: values.monthlyComments
      .filter((item) => item.month && item.comment.trim())
      .map((item) => ({
        month: item.month,
        comment: item.comment.trim(),
        strengths: item.strengths.trim() || undefined,
        improvements: item.improvements.trim() || undefined,
      })),
  }
}

export async function getClassGradeRecords(classId: string, academicPeriod?: string) {
  const { data } = await api.get<ListResponse<unknown>>(`/classes/${classId}/grade-records`, {
    params: { academic_period: academicPeriod || undefined },
  })
  return (data.data ?? []).map(normalizeGradebook)
}

export async function getStudentGradeRecords(studentId: string, academicPeriod?: string) {
  const { data } = await api.get<ListResponse<unknown>>(`/students/${studentId}/grade-records`, {
    params: { academic_period: academicPeriod || undefined },
  })
  return (data.data ?? []).map(normalizeGradebook)
}

export async function saveGradebookRecord(values: GradebookFormValues) {
  const { data } = await api.put<ApiResponse<unknown>>('/grade-records', toPayload(values))
  if (!data.data) throw new Error(data.message || 'Không lưu được học bạ.')
  return normalizeGradebook(data.data)
}

export async function publishGradebookRecord(recordId: string) {
  const { data } = await api.patch<ApiResponse<unknown>>(`/grade-records/${recordId}/publish`)
  if (!data.data) throw new Error(data.message || 'Không công bố được học bạ.')
  return normalizeGradebook(data.data)
}
