export type AttendanceStatus = 'present' | 'absent'

export interface ParentAttendanceRecord {
  id: string
  studentId: string
  studentName: string
  studentCode: string
  classId: string
  className: string
  classCode: string
  subjectName: string
  teacherName: string
  sessionId: string
  topic: string
  startTime: string
  endTime: string
  sessionStatus: string
  attendanceStatus: string
  status: AttendanceStatus
  sessionDate: string
  markedAt: string
  editedCount: number
}

export interface ParentAttendanceSummary {
  total: number
  present: number
  absent: number
  attendanceRate: number
}

export interface ParentAttendanceData {
  records: ParentAttendanceRecord[]
  summary: ParentAttendanceSummary
  asOf?: string
}

export interface ParentAttendanceFilters {
  studentId?: string
  classId?: string
  status?: string
  from?: string
  to?: string
}
