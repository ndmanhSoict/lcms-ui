import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  StudentAssignmentItem,
  StudentClassItem,
  StudentGradeItem,
  StudentOverviewData,
  StudentSessionItem,
} from './types'

type RawRecord = Record<string, unknown>

interface StudentOverviewDto {
  profile?: RawRecord | null
  classes?: {
    total_active?: number
    totalActive?: number
    items?: unknown[]
  }
  schedule?: {
    today_sessions?: unknown[]
    todaySessions?: unknown[]
    upcoming_sessions?: unknown[]
    upcomingSessions?: unknown[]
  }
  attendance?: {
    total?: number
    present?: number
    absent?: number
    attendance_rate?: number
    attendanceRate?: number
    last_30_days_total?: number
    last30DaysTotal?: number
  }
  assignments?: {
    active?: unknown[]
    submission_by_status?: Record<string, number>
    submissionByStatus?: Record<string, number>
  }
  grades?: {
    latest_published?: unknown[]
    latestPublished?: unknown[]
  }
  finance?: {
    unpaid_invoices?: number
    unpaidInvoices?: number
    unpaid_amount?: number
    unpaidAmount?: number
    by_status?: Record<string, { count?: number; amount?: number }>
    byStatus?: Record<string, { count?: number; amount?: number }>
  }
  communication?: {
    unread_notifications?: number
    unreadNotifications?: number
    unread_messages?: number
    unreadMessages?: number
  }
  as_of?: string
  asOf?: string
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

function normalizeStatusMap(value: Record<string, number> | undefined) {
  return Object.fromEntries(
    Object.entries(value ?? {}).map(([key, count]) => [key, numberValue(count)]),
  )
}

function normalizeFinanceStatus(
  value: Record<string, { count?: number; amount?: number }> | undefined,
) {
  return Object.fromEntries(
    Object.entries(value ?? {}).map(([key, item]) => [
      key,
      {
        count: numberValue(item.count),
        amount: numberValue(item.amount),
      },
    ]),
  )
}

function normalizeClass(item: unknown): StudentClassItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)
  const teacher = record(raw.teacher ?? raw.teacherId ?? raw.teacher_id)

  return {
    id: firstText(raw.id, raw._id, raw.classId, raw.class_id, classInfo.id, classInfo._id),
    name: firstText(raw.name, raw.className, raw.class_name, classInfo.name) || 'Lớp chưa đặt tên',
    code: firstText(raw.code, raw.classCode, raw.class_code, classInfo.code),
    subjectName:
      firstText(raw.subjectName, raw.subject_name, classInfo.subjectName, classInfo.subject_name) ||
      'Môn học',
    teacherName:
      firstText(raw.teacherName, raw.teacher_name, teacher.fullName, teacher.full_name) ||
      'Giáo viên',
    schedule: firstText(raw.schedule, classInfo.schedule) || 'Chưa cập nhật lịch',
    status: firstText(raw.status, classInfo.status) || 'active',
  }
}

function normalizeSession(item: unknown): StudentSessionItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)

  return {
    id: firstText(raw.id, raw._id),
    classId: firstText(raw.classId, raw.class_id, classInfo.id, classInfo._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.code) ||
      'Lớp chưa đặt tên',
    topic: firstText(raw.topic) || 'Nội dung buổi học',
    sessionDate: firstText(raw.sessionDate, raw.session_date, raw.date),
    startTime: firstText(raw.startTime, raw.start_time),
    endTime: firstText(raw.endTime, raw.end_time),
    status: firstText(raw.status) || 'scheduled',
    attendanceStatus: firstText(raw.attendanceStatus, raw.attendance_status) || 'pending',
  }
}

function normalizeAssignment(item: unknown): StudentAssignmentItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)
  const submission = record(raw.submission)

  return {
    id: firstText(raw.id, raw._id),
    classId: firstText(raw.classId, raw.class_id, classInfo.id, classInfo._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.code) ||
      'Lớp chưa đặt tên',
    title: firstText(raw.title, raw.name) || 'Bài tập chưa đặt tên',
    description: firstText(raw.description, raw.content),
    dueDate: firstText(raw.dueDate, raw.due_date, raw.deadline),
    status: firstText(raw.status, raw.submissionStatus, raw.submission_status, submission.status) || 'pending',
    score: nullableNumber(raw.score ?? submission.score),
  }
}

function normalizeGrade(item: unknown): StudentGradeItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)

  return {
    id: firstText(raw.id, raw._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.code) ||
      'Lớp chưa đặt tên',
    subjectName:
      firstText(raw.subjectName, raw.subject_name, classInfo.subjectName, classInfo.subject_name) ||
      'Môn học',
    academicPeriod: firstText(raw.academicPeriod, raw.academic_period) || 'Học kỳ hiện tại',
    score: nullableNumber(raw.score ?? raw.averageScore ?? raw.average_score),
    letterGrade: firstText(raw.letterGrade, raw.letter_grade),
    comment: firstText(raw.comment, raw.feedback),
    publishedAt: firstText(raw.publishedAt, raw.published_at, raw.updatedAt, raw.updated_at),
  }
}

function normalizeStudentOverview(data: StudentOverviewDto | undefined): StudentOverviewData {
  return {
    profile: (data?.profile as StudentOverviewData['profile']) ?? null,
    classes: {
      totalActive: numberValue(data?.classes?.total_active ?? data?.classes?.totalActive),
      items: arrayValue(data?.classes?.items).map(normalizeClass),
    },
    schedule: {
      todaySessions: arrayValue(data?.schedule?.today_sessions ?? data?.schedule?.todaySessions).map(
        normalizeSession,
      ),
      upcomingSessions: arrayValue(
        data?.schedule?.upcoming_sessions ??
        data?.schedule?.upcomingSessions,
      ).map(normalizeSession),
    },
    attendance: {
      total: numberValue(data?.attendance?.total),
      present: numberValue(data?.attendance?.present),
      absent: numberValue(data?.attendance?.absent),
      attendanceRate: numberValue(
        data?.attendance?.attendance_rate ?? data?.attendance?.attendanceRate,
      ),
      last30DaysTotal: numberValue(
        data?.attendance?.last_30_days_total ?? data?.attendance?.last30DaysTotal,
      ),
    },
    assignments: {
      active: arrayValue(data?.assignments?.active).map(normalizeAssignment),
      submissionByStatus: normalizeStatusMap(
        data?.assignments?.submission_by_status ?? data?.assignments?.submissionByStatus,
      ),
    },
    grades: {
      latestPublished: arrayValue(
        data?.grades?.latest_published ??
        data?.grades?.latestPublished,
      ).map(normalizeGrade),
    },
    finance: {
      unpaidInvoices: numberValue(data?.finance?.unpaid_invoices ?? data?.finance?.unpaidInvoices),
      unpaidAmount: numberValue(data?.finance?.unpaid_amount ?? data?.finance?.unpaidAmount),
      byStatus: normalizeFinanceStatus(data?.finance?.by_status ?? data?.finance?.byStatus),
    },
    communication: {
      unreadNotifications: numberValue(
        data?.communication?.unread_notifications ?? data?.communication?.unreadNotifications,
      ),
      unreadMessages: numberValue(
        data?.communication?.unread_messages ?? data?.communication?.unreadMessages,
      ),
    },
    asOf: data?.as_of ?? data?.asOf,
  }
}

export async function getStudentOverview() {
  const { data } = await api.get<ApiResponse<StudentOverviewDto>>('/student/my-overview')
  return normalizeStudentOverview(data.data)
}
