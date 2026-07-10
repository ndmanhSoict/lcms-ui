import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  ParentAttendanceData as StudentAttendanceData,
  ParentAttendanceFilters as StudentAttendanceFilters,
  ParentAttendanceRecord as StudentAttendanceRecord,
  ParentAttendanceSummary as StudentAttendanceSummary,
} from '@/features/parent-attendance/types'

type RawRecord = Record<string, unknown>

interface StudentAttendanceDto {
  records?: unknown[]
  summary?: {
    total?: number
    present?: number
    absent?: number
    attendance_rate?: number
    attendanceRate?: number
  }
  as_of?: string
  asOf?: string
}

function record(value: unknown): RawRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as RawRecord) : {}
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

function attendanceStatus(value: unknown) {
  return text(value) === 'present' ? 'present' : 'absent'
}

function normalizeRecord(item: unknown): StudentAttendanceRecord {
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
    status: attendanceStatus(raw.status),
    sessionDate: firstText(raw.session_date, raw.sessionDate),
    markedAt: firstText(raw.marked_at, raw.markedAt),
    editedCount: numberValue(raw.edited_count ?? raw.editedCount),
  }
}

function normalizeSummary(summary: StudentAttendanceDto['summary']): StudentAttendanceSummary {
  return {
    total: numberValue(summary?.total),
    present: numberValue(summary?.present),
    absent: numberValue(summary?.absent),
    attendanceRate: numberValue(summary?.attendance_rate ?? summary?.attendanceRate),
  }
}

export async function getStudentAttendance(
  studentId: string,
  filters: StudentAttendanceFilters
): Promise<StudentAttendanceData> {
  const { data } = await api.get<ApiResponse<StudentAttendanceDto>>(
    `/students/${studentId}/attendance-history`,
    {
      params: {
        class_id: filters.classId || undefined,
        status: filters.status || undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
      },
    }
  )

  return {
    records: (data.data?.records ?? []).map(normalizeRecord),
    summary: normalizeSummary(data.data?.summary),
    asOf: data.data?.as_of ?? data.data?.asOf,
  }
}
