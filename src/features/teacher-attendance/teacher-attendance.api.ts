import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { AttendanceSubmitStatus } from '@/features/branch-classes/types'
import { AxiosError } from 'axios'
import type {
  AttendanceMarkStatus,
  AttendanceRecordItem,
  AttendanceStudentRow,
  AttendanceSummary,
  SessionAttendanceData,
} from './types'

type StudentRef = {
  _id?: string
  id?: string
}

interface AttendanceDto {
  _id?: string
  id?: string
  sessionId?: string
  session_id?: string
  studentId?: string | StudentRef
  student_id?: string | StudentRef
  classId?: string
  class_id?: string
  branchId?: string
  branch_id?: string
  sessionDate?: string
  session_date?: string
  status?: AttendanceMarkStatus
  note?: string | null
  createdAt?: string
  created_at?: string
}

interface SessionAttendanceDto {
  session_id?: string
  sessionId?: string
  session_date?: string
  sessionDate?: string
  attendance_status?: AttendanceSubmitStatus
  attendanceStatus?: AttendanceSubmitStatus
  records?: AttendanceDto[]
  summary?: Partial<AttendanceSummary>
}

interface MarkAttendanceResponseDto {
  session_id?: string
  sessionId?: string
  total_present?: number
  total_absent?: number
  attendance_records?: AttendanceDto[]
}

function getRefId(value: string | StudentRef | undefined) {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value._id ?? value.id ?? ''
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeRecord(item: AttendanceDto): AttendanceRecordItem {
  return {
    id: item._id ?? item.id ?? '',
    sessionId: item.sessionId ?? item.session_id ?? '',
    studentId: getRefId(item.studentId ?? item.student_id),
    classId: item.classId ?? item.class_id ?? '',
    branchId: item.branchId ?? item.branch_id ?? '',
    sessionDate: item.sessionDate ?? item.session_date ?? '',
    status: item.status ?? 'present',
    note: item.note ?? '',
    createdAt: item.createdAt ?? item.created_at,
  }
}

function summarize(records: AttendanceRecordItem[], apiSummary?: Partial<AttendanceSummary>): AttendanceSummary {
  const computed = records.reduce<AttendanceSummary>(
    (acc, record) => {
      acc[record.status] += 1
      acc.total += 1
      return acc
    },
    { present: 0, absent: 0, late: 0, excused: 0, total: 0 },
  )

  return {
    present: apiSummary?.present ?? computed.present,
    absent: apiSummary?.absent ?? computed.absent,
    late: apiSummary?.late ?? computed.late,
    excused: apiSummary?.excused ?? computed.excused,
    total: apiSummary?.total ?? computed.total,
  }
}

function toPayload(records: AttendanceStudentRow[]) {
  return {
    records: records.map((record) => ({
      student_id: record.studentId,
      status: record.status,
      note: record.note.trim() || undefined,
    })),
  }
}

export async function getTeacherSessionAttendance(sessionId: string): Promise<SessionAttendanceData> {
  try {
    const { data } = await api.get<ApiResponse<SessionAttendanceDto>>(`/sessions/${sessionId}/attendance`)
    const payload = data.data
    const records = arrayValue(payload?.records).map(normalizeRecord)

    return {
      sessionId: payload?.session_id ?? payload?.sessionId ?? sessionId,
      sessionDate: payload?.session_date ?? payload?.sessionDate ?? '',
      attendanceStatus: payload?.attendance_status ?? payload?.attendanceStatus ?? 'pending',
      records,
      summary: summarize(records, payload?.summary),
    }
  } catch (error) {
    if (error instanceof AxiosError && error.response?.status === 404) {
      return {
        sessionId,
        sessionDate: '',
        attendanceStatus: 'pending',
        records: [],
        summary: summarize([]),
      }
    }
    throw error
  }
}

export async function markTeacherSessionAttendance(
  sessionId: string,
  records: AttendanceStudentRow[],
): Promise<SessionAttendanceData> {
  const { data } = await api.post<ApiResponse<MarkAttendanceResponseDto>>(
    `/sessions/${sessionId}/attendance`,
    toPayload(records),
  )
  const payload = data.data
  const attendanceRecords = arrayValue(payload?.attendance_records).map(normalizeRecord)

  return {
    sessionId: payload?.session_id ?? payload?.sessionId ?? sessionId,
    sessionDate: attendanceRecords[0]?.sessionDate ?? '',
    attendanceStatus: 'submitted',
    records: attendanceRecords,
    summary: summarize(attendanceRecords, {
      present: payload?.total_present,
      absent: payload?.total_absent,
      total: attendanceRecords.length,
    }),
  }
}

export async function updateTeacherAttendanceRecords(
  sessionId: string,
  records: AttendanceStudentRow[],
): Promise<AttendanceRecordItem[]> {
  const results = await Promise.all(
    records.map(async (record) => {
      const { data } = await api.patch<ApiResponse<AttendanceDto>>(
        `/sessions/${sessionId}/attendance/${record.studentId}`,
        {
          status: record.status,
          note: record.note.trim() || undefined,
        },
      )
      if (!data.data) throw new Error(data.message || 'Không cập nhật được điểm danh.')
      return normalizeRecord(data.data)
    }),
  )
  return results
}
