import type { UserRole } from './auth'

// ── Branch ──────────────────────────────────────────────────────

export interface Branch {
  _id: string
  name: string
  code: string
  address?: string
  phone?: string
  email?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// ── User ────────────────────────────────────────────────────────

export interface User {
  _id: string
  fullName: string
  email: string
  phone?: string
  role: UserRole
  branchId: string | null
  userCode: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type Gender = 'male' | 'female' | 'other'

// ── Teacher ─────────────────────────────────────────────────────

export interface TeacherInfo {
  subjects: string[]
  joinDate: string | null
  activeClassIds: string[]
}

export interface Teacher extends User {
  teacherInfo?: TeacherInfo
}

// ── Parent ──────────────────────────────────────────────────────

export interface ParentStudentSummary {
  _id: string
  fullName: string
  userCode: string
  phone?: string
  dateOfBirth?: string | null
  gender?: Gender | null
  studentInfo?: {
    grade?: number | null
    schoolName?: string | null
  }
}

export interface ParentInfo {
  relationship?: 'father' | 'mother' | 'guardian' | 'other' | null
  studentIds: string[] | ParentStudentSummary[]
}

export interface Parent extends User {
  dateOfBirth?: string | null
  gender?: Gender | null
  avatarUrl?: string | null
  parentInfo?: ParentInfo
}

// ── Class ───────────────────────────────────────────────────────

export type ClassStatus = 'active' | 'closed'

export interface Class {
  _id: string
  name: string
  code: string
  branchId: string
  teacherId: string
  subjectName: string
  status: ClassStatus
  studentCount: number
  maxStudents?: number
  schedule?: string
  startDate?: string
  endDate?: string
  tuitionFee?: number
  createdAt: string
}

// ── Enrollment ──────────────────────────────────────────────────

export type EnrollmentStatus = 'active' | 'left' | 'completed'

export interface Enrollment {
  _id: string
  studentId: string
  classId: string
  branchId: string
  status: EnrollmentStatus
  enrolledAt: string
  leftAt?: string | null
  reason?: string | null
}

export interface ClassStudentItem {
  _id: string
  enrolledAt: string
  leftAt?: string | null
  leftReason?: string | null
  studentId: {
    _id: string
    fullName: string
    userCode: string
    phone?: string | null
    email: string
    dateOfBirth?: string | null
  }
}

// ── ClassSession ────────────────────────────────────────────────

export type SessionStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
export type AttendanceSubmitStatus = 'pending' | 'submitted'

export interface ClassSession {
  _id: string
  classId: string
  branchId: string
  teacherId: string
  sessionDate: string
  startTime: string
  endTime: string
  topic?: string | null
  status: SessionStatus
  attendanceStatus: AttendanceSubmitStatus
  createdAt: string
}

// ── Attendance ──────────────────────────────────────────────────

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused'

export interface Attendance {
  _id: string
  sessionId: string
  studentId: string
  classId: string
  branchId: string
  sessionDate: string
  status: AttendanceStatus
  note?: string | null
  createdAt: string
}
