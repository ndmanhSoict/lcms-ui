export type StudentScheduleStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled' | string

export interface StudentScheduleSession {
  id: string
  classId: string
  className: string
  classCode: string
  subjectName: string
  teacherName: string
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
  status: StudentScheduleStatus
  attendanceStatus: string
  location: string
}

export interface StudentScheduleSummary {
  totalInMonth: number
  todayTotal: number
  upcomingTotal: number
  completedTotal: number
  uniqueClassTotal: number
  nextSession: StudentScheduleSession | null
}
