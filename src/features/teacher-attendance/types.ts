import type { AttendanceSubmitStatus } from '@/features/branch-classes/types'

export type AttendanceMarkStatus = 'present' | 'absent' | 'late' | 'excused'

export interface AttendanceRecordItem {
  id: string
  sessionId: string
  studentId: string
  classId: string
  branchId: string
  sessionDate: string
  status: AttendanceMarkStatus
  note: string
  createdAt?: string
}

export interface AttendanceSummary {
  present: number
  absent: number
  late: number
  excused: number
  total: number
}

export interface SessionAttendanceData {
  sessionId: string
  sessionDate: string
  attendanceStatus: AttendanceSubmitStatus
  records: AttendanceRecordItem[]
  summary: AttendanceSummary
}

export interface AttendanceStudentRow {
  studentId: string
  fullName: string
  userCode?: string
  email?: string
  status: AttendanceMarkStatus
  note: string
  recordId?: string
  hasRecord: boolean
}
