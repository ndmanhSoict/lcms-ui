import type { Teacher } from '@/types/models'

export interface TeacherSessionItem {
  id: string
  classId: string
  className: string
  topic: string
  sessionDate: string
  startTime: string
  endTime: string
  status: string
  attendanceStatus: string
}

export interface TeacherOverviewData {
  profile: Teacher | null
  classSummary: {
    total: number
    active: number
    upcoming: number
    completed: number
    totalStudents: number
  }
  schedule: {
    todaySessions: TeacherSessionItem[]
    upcomingSessions: TeacherSessionItem[]
    pendingAttendanceCount: number
  }
  assignments: {
    active: number
    draft: number
    dueSoon: number
    pendingSubmissions: number
  }
  communication: {
    unreadNotifications: number
    unreadMessages: number
  }
  asOf?: string
}
