import type { Parent } from '@/types/models'

export interface ParentChildItem {
  id: string
  fullName: string
  userCode: string
  phone: string
  dateOfBirth: string
  gender: string
  grade: number | null
  schoolName: string
  activeClasses: ParentChildClassItem[]
  activeClassCount: number
  attendanceLast30Days: {
    total: number
    present: number
    absent: number
    attendanceRate: number
  }
}

export interface ParentChildClassItem {
  id: string
  name: string
  code: string
  description: string
  subjectName: string
  teacherName: string
  schedule: string
  weeklySchedule: ParentClassScheduleSlot[]
  status: string
  classType: string
  studentCount: number
  maxStudents: number | null
  startDate: string
  endDate: string
  totalSessions: number
  completedSessions: number
  tuitionFee: number
}

export interface ParentClassScheduleSlot {
  dayOfWeek: number | null
  startTime: string
  endTime: string
  roomCode: string
}

export interface ParentSessionItem {
  id: string
  classId: string
  className: string
  subjectName: string
  topic: string
  sessionDate: string
  startTime: string
  endTime: string
  status: string
}

export interface ParentAssignmentItem {
  id: string
  classId: string
  className: string
  title: string
  dueDate: string
  assignmentType: string
  maxScore: number | null
}

export interface ParentGradeItem {
  id: string
  studentId: string
  studentName: string
  classId: string
  className: string
  subjectName: string
  academicPeriod: string
  score: number | null
  comment: string
  publishedAt: string
}

export interface ParentOverviewData {
  profile: Parent | null
  children: ParentChildItem[]
  schedule: {
    todaySessions: ParentSessionItem[]
    upcomingSessions: ParentSessionItem[]
  }
  assignments: {
    activeVisible: ParentAssignmentItem[]
  }
  grades: {
    latestPublished: ParentGradeItem[]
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
