import type { User } from '@/types/models'

export interface StudentClassItem {
  id: string
  name: string
  code: string
  subjectName: string
  teacherName: string
  schedule: string
  status: string
}

export interface StudentSessionItem {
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

export interface StudentAssignmentItem {
  id: string
  classId: string
  className: string
  title: string
  description: string
  dueDate: string
  status: string
  score: number | null
}

export interface StudentGradeItem {
  id: string
  className: string
  subjectName: string
  academicPeriod: string
  score: number | null
  letterGrade: string
  comment: string
  publishedAt: string
}

export interface StudentOverviewData {
  profile: User | null
  classes: {
    totalActive: number
    items: StudentClassItem[]
  }
  schedule: {
    todaySessions: StudentSessionItem[]
    upcomingSessions: StudentSessionItem[]
  }
  attendance: {
    total: number
    present: number
    absent: number
    attendanceRate: number
    last30DaysTotal: number
  }
  assignments: {
    active: StudentAssignmentItem[]
    submissionByStatus: Record<string, number>
  }
  grades: {
    latestPublished: StudentGradeItem[]
  }
  finance: {
    unpaidInvoices: number
    unpaidAmount: number
    byStatus: Record<string, { count: number; amount: number }>
  }
  communication: {
    unreadNotifications: number
    unreadMessages: number
  }
  asOf?: string
}
