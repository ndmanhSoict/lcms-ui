import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  ParentAttendanceData,
  ParentAttendanceFilters,
  ParentAttendanceRecord,
  ParentAttendanceSummary,
} from './types'

type RawRecord = Record<string, unknown>

interface ParentAttendanceDto {
  records?: unknown[]
  summary?: {
    total?: number
    present?: number
    absent?: number
    late?: number
    excused?: number
    attendance_rate?: number
    attendanceRate?: number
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

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function arrayValue(value: unknown) {
  return Array.isArray(value) ? value : []
}

function normalizeRecord(item: unknown): ParentAttendanceRecord {
  const raw = record(item)

  return {
    id: firstText(raw.id, raw._id),
    studentId: firstText(raw.student_id, raw.studentId),
    studentName: firstText(raw.student_name, raw.studentName) || 'Học sinh',
    studentCode: firstText(raw.student_code, raw.studentCode),
    classId: firstText(raw.class_id, raw.classId),
    className: firstText(raw.class_name, raw.className) || 'Lớp học',
    classCode: firstText(raw.class_code, raw.classCode),
    subjectName: firstText(raw.subject_name, raw.subjectName) || 'Môn học',
    teacherName: firstText(raw.teacher_name, raw.teacherName) || 'Giáo viên',
    sessionId: firstText(raw.session_id, raw.sessionId),
    topic: firstText(raw.topic) || 'Nội dung buổi học',
    startTime: firstText(raw.start_time, raw.startTime),
    endTime: firstText(raw.end_time, raw.endTime),
    sessionStatus: firstText(raw.session_status, raw.sessionStatus),
    attendanceStatus: firstText(raw.attendance_status, raw.attendanceStatus),
    status: firstText(raw.status) || 'present',
    sessionDate: firstText(raw.session_date, raw.sessionDate),
    markedAt: firstText(raw.marked_at, raw.markedAt),
    editedCount: numberValue(raw.edited_count ?? raw.editedCount),
  }
}

function normalizeSummary(summary: ParentAttendanceDto['summary']): ParentAttendanceSummary {
  return {
    total: numberValue(summary?.total),
    present: numberValue(summary?.present),
    absent: numberValue(summary?.absent),
    late: numberValue(summary?.late),
    excused: numberValue(summary?.excused),
    attendanceRate: numberValue(summary?.attendance_rate ?? summary?.attendanceRate),
  }
}

function normalizeAttendance(data: ParentAttendanceDto | undefined): ParentAttendanceData {
  return {
    records: arrayValue(data?.records).map(normalizeRecord),
    summary: normalizeSummary(data?.summary),
    asOf: data?.as_of ?? data?.asOf,
  }
}

export async function getParentAttendance(filters: ParentAttendanceFilters) {
  const params = {
    student_id: filters.studentId || undefined,
    class_id: filters.classId || undefined,
    status: filters.status || undefined,
    from: filters.from || undefined,
    to: filters.to || undefined,
  }
  const { data } = await api.get<ApiResponse<ParentAttendanceDto>>('/parents/my-attendance', {
    params,
  })
  return normalizeAttendance(data.data)
}
