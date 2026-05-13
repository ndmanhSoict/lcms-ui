export type ClassStatus = 'active' | 'closed'
export type EnrollmentStatus = 'active' | 'left' | 'completed'
export type SessionStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
export type AttendanceSubmitStatus = 'pending' | 'submitted'

export interface PaginationMeta {
  totalItems: number
  totalPages: number
  currentPage: number
  limit: number
}

export interface ClassItem {
  id: string
  name: string
  code: string
  branchId: string
  teacherId: string
  teacherName?: string
  subjectName: string
  classType: 'course' | 'ongoing'
  status: ClassStatus
  studentCount: number
  maxStudents: number
  schedule: string
  startDate?: string
  endDate?: string
  tuitionFee: number
  createdAt?: string
}

export interface ClassFormValues {
  name: string
  code: string
  teacherId: string
  subjectName: string
  classType: 'course' | 'ongoing'
  maxStudents: string
  schedule: string
  startDate: string
  endDate: string
  tuitionFee: string
}

export interface UserOption {
  id: string
  fullName: string
  email: string
  phone?: string
  userCode?: string
  isActive: boolean
}

export interface ClassStudent {
  enrollmentId: string
  classId: string
  branchId: string
  enrolledAt?: string
  leftAt?: string | null
  leftReason?: string | null
  student: UserOption
}

export interface ClassSession {
  id: string
  classId: string
  branchId: string
  teacherId: string
  sessionDate: string
  startTime: string
  endTime: string
  topic?: string | null
  status: SessionStatus
  attendanceStatus: AttendanceSubmitStatus
  createdAt?: string
}

export interface SessionFormValues {
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
}
