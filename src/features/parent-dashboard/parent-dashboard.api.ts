import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  ParentAssignmentItem,
  ParentClassScheduleSlot,
  ParentChildClassItem,
  ParentChildItem,
  ParentGradeItem,
  ParentOverviewData,
  ParentSessionItem,
} from './types'

type RawRecord = Record<string, unknown>

interface ParentOverviewDto {
  profile?: RawRecord | null
  children?: unknown[]
  schedule?: {
    today_sessions?: unknown[]
    todaySessions?: unknown[]
    upcoming_sessions?: unknown[]
    upcomingSessions?: unknown[]
  }
  assignments?: {
    active_visible?: unknown[]
    activeVisible?: unknown[]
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

function normalizeFinanceStatus(
  value: Record<string, { count?: number; amount?: number }> | undefined
) {
  return Object.fromEntries(
    Object.entries(value ?? {}).map(([key, item]) => [
      key,
      {
        count: numberValue(item.count),
        amount: numberValue(item.amount),
      },
    ])
  )
}

function normalizeScheduleSlot(item: unknown): ParentClassScheduleSlot {
  const raw = record(item)

  return {
    dayOfWeek: nullableNumber(raw.dayOfWeek ?? raw.day_of_week),
    startTime: firstText(raw.startTime, raw.start_time),
    endTime: firstText(raw.endTime, raw.end_time),
    roomCode: firstText(raw.roomCode, raw.room_code),
  }
}

function formatWeeklySchedule(slots: ParentClassScheduleSlot[]) {
  if (!slots.length) return 'Chưa cập nhật lịch'

  const dayLabels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return slots
    .map((slot) => {
      const dayLabel =
        slot.dayOfWeek === null ? 'Ngày học' : (dayLabels[slot.dayOfWeek] ?? 'Ngày học')
      const time =
        slot.startTime && slot.endTime ? `${slot.startTime}-${slot.endTime}` : 'chưa có giờ'
      return `${dayLabel} ${time}${slot.roomCode ? ` · ${slot.roomCode}` : ''}`
    })
    .join(', ')
}

function normalizeChildClass(item: unknown): ParentChildClassItem {
  if (typeof item === 'string') {
    return {
      id: item,
      name: 'Lớp đang học',
      code: '',
      description: '',
      subjectName: 'Môn học',
      teacherName: 'Giáo viên',
      weeklySchedule: [],
      schedule: 'Chưa cập nhật lịch',
      status: 'active',
      classType: 'ongoing',
      studentCount: 0,
      maxStudents: null,
      startDate: '',
      endDate: '',
      totalSessions: 0,
      completedSessions: 0,
      tuitionFee: 0,
    }
  }

  const raw = record(item)
  const subject = record(raw.subject)
  const teacher = record(raw.teacher ?? raw.teacherId ?? raw.teacher_id ?? raw.teacherSnapshot)
  const courseInfo = record(raw.courseInfo ?? raw.course_info)
  const ongoingInfo = record(raw.ongoingInfo ?? raw.ongoing_info)
  const weeklySchedule = arrayValue(raw.weeklySchedule ?? raw.weekly_schedule).map(
    normalizeScheduleSlot
  )

  return {
    id: firstText(raw.id, raw._id),
    name: firstText(raw.name, raw.className, raw.class_name) || 'Lớp đang học',
    code: firstText(raw.code, raw.classCode, raw.class_code),
    description: firstText(raw.description),
    subjectName:
      firstText(raw.subjectName, raw.subject_name, subject.name, raw.subject) || 'Môn học',
    teacherName:
      firstText(raw.teacherName, raw.teacher_name, teacher.fullName, teacher.full_name) ||
      'Giáo viên',
    weeklySchedule,
    schedule:
      firstText(raw.schedule, raw.weeklyScheduleText, raw.weekly_schedule_text) ||
      formatWeeklySchedule(weeklySchedule),
    status: firstText(raw.status) || 'active',
    classType: firstText(raw.classType, raw.class_type) || 'ongoing',
    studentCount: numberValue(raw.studentCount ?? raw.student_count),
    maxStudents: nullableNumber(raw.maxStudents ?? raw.max_students),
    startDate: firstText(courseInfo.startDate, courseInfo.start_date),
    endDate: firstText(courseInfo.endDate, courseInfo.end_date),
    totalSessions: numberValue(courseInfo.totalSessions ?? courseInfo.total_sessions),
    completedSessions: numberValue(courseInfo.completedSessions ?? courseInfo.completed_sessions),
    tuitionFee: numberValue(courseInfo.feePerCourse ?? ongoingInfo.feePerSession),
  }
}

function normalizeChild(item: unknown): ParentChildItem {
  const raw = record(item)
  const studentInfo = record(raw.studentInfo ?? raw.student_info)
  const attendance = record(raw.attendance_last_30_days ?? raw.attendanceLast30Days)
  const activeClassIds = arrayValue(studentInfo.activeClassIds ?? studentInfo.active_class_ids)
  const activeClasses = activeClassIds.map(normalizeChildClass)

  return {
    id: firstText(raw.id, raw._id),
    fullName: firstText(raw.fullName, raw.full_name) || 'Học sinh',
    userCode: firstText(raw.userCode, raw.user_code),
    phone: firstText(raw.phone),
    dateOfBirth: firstText(raw.dateOfBirth, raw.date_of_birth),
    gender: firstText(raw.gender),
    grade: nullableNumber(studentInfo.grade),
    schoolName: firstText(studentInfo.schoolName, studentInfo.school_name),
    activeClasses,
    activeClassCount: activeClasses.length,
    attendanceLast30Days: {
      total: numberValue(attendance.total),
      present: numberValue(attendance.present),
      absent: numberValue(attendance.absent),
      attendanceRate: numberValue(attendance.attendance_rate ?? attendance.attendanceRate),
    },
  }
}

function normalizeSession(item: unknown): ParentSessionItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)
  const subject = record(classInfo.subject)

  return {
    id: firstText(raw.id, raw._id),
    classId: firstText(raw.classId, raw.class_id, classInfo.id, classInfo._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.classCode) ||
      'Lớp chưa đặt tên',
    subjectName:
      firstText(raw.subjectName, raw.subject_name, subject.name, classInfo.subjectName) ||
      'Môn học',
    topic: firstText(raw.topic) || 'Nội dung buổi học',
    sessionDate: firstText(raw.sessionDate, raw.session_date, raw.date),
    startTime: firstText(raw.startTime, raw.start_time),
    endTime: firstText(raw.endTime, raw.end_time),
    status: firstText(raw.status) || 'scheduled',
  }
}

function normalizeAssignment(item: unknown): ParentAssignmentItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)

  return {
    id: firstText(raw.id, raw._id),
    classId: firstText(raw.classId, raw.class_id, classInfo.id, classInfo._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.classCode) || 'Lớp học',
    title: firstText(raw.title, raw.name) || 'Bài tập chưa đặt tên',
    dueDate: firstText(raw.dueDate, raw.due_date, raw.deadline),
    assignmentType: firstText(raw.assignmentType, raw.assignment_type) || 'Bài tập',
    maxScore: nullableNumber(raw.maxScore ?? raw.max_score),
  }
}

function normalizeGrade(item: unknown): ParentGradeItem {
  const raw = record(item)
  const classInfo = record(raw.class ?? raw.classId ?? raw.class_id)
  const subject = record(classInfo.subject)
  const student = record(raw.student ?? raw.studentId ?? raw.student_id)

  return {
    id: firstText(raw.id, raw._id),
    studentId: firstText(raw.studentId, raw.student_id, student.id, student._id),
    studentName:
      firstText(raw.studentName, raw.student_name, student.fullName, student.full_name) ||
      'Học sinh',
    classId: firstText(raw.classId, raw.class_id, classInfo.id, classInfo._id),
    className:
      firstText(raw.className, raw.class_name, classInfo.name, classInfo.classCode) || 'Lớp học',
    subjectName:
      firstText(raw.subjectName, raw.subject_name, subject.name, classInfo.subjectName) ||
      'Môn học',
    academicPeriod: firstText(raw.academicPeriod, raw.academic_period) || 'Kỳ học hiện tại',
    score: nullableNumber(raw.finalScore ?? raw.final_score ?? raw.score ?? raw.averageScore),
    comment: firstText(raw.teacherComment, raw.teacher_comment, raw.comment),
    publishedAt: firstText(raw.publishedAt, raw.published_at, raw.updatedAt, raw.updated_at),
  }
}

function normalizeParentOverview(data: ParentOverviewDto | undefined): ParentOverviewData {
  return {
    profile: (data?.profile as ParentOverviewData['profile']) ?? null,
    children: arrayValue(data?.children).map(normalizeChild),
    schedule: {
      todaySessions: arrayValue(
        data?.schedule?.today_sessions ?? data?.schedule?.todaySessions
      ).map(normalizeSession),
      upcomingSessions: arrayValue(
        data?.schedule?.upcoming_sessions ?? data?.schedule?.upcomingSessions
      ).map(normalizeSession),
    },
    assignments: {
      activeVisible: arrayValue(
        data?.assignments?.active_visible ?? data?.assignments?.activeVisible
      ).map(normalizeAssignment),
    },
    grades: {
      latestPublished: arrayValue(
        data?.grades?.latest_published ?? data?.grades?.latestPublished
      ).map(normalizeGrade),
    },
    finance: {
      unpaidInvoices: numberValue(data?.finance?.unpaid_invoices ?? data?.finance?.unpaidInvoices),
      unpaidAmount: numberValue(data?.finance?.unpaid_amount ?? data?.finance?.unpaidAmount),
      byStatus: normalizeFinanceStatus(data?.finance?.by_status ?? data?.finance?.byStatus),
    },
    communication: {
      unreadNotifications: numberValue(
        data?.communication?.unread_notifications ?? data?.communication?.unreadNotifications
      ),
      unreadMessages: numberValue(
        data?.communication?.unread_messages ?? data?.communication?.unreadMessages
      ),
    },
    asOf: data?.as_of ?? data?.asOf,
  }
}

export async function getParentOverview() {
  const { data } = await api.get<ApiResponse<ParentOverviewDto>>('/parents/my-overview')
  return normalizeParentOverview(data.data)
}
