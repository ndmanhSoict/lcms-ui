import type { ClassItem, PaginationMeta } from '@/features/branch-classes/types'

export type SessionStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
export type AttendanceStatus = 'pending' | 'submitted'

export interface SessionItem {
  id: string
  classId: string
  className: string
  classCode: string
  branchId: string
  teacherId: string
  teacherName: string
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
  status: SessionStatus
  attendanceStatus: AttendanceStatus
  createdAt?: string
}

export interface SessionFormValues {
  classId: string
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
  status: SessionStatus
}

export interface SessionListResult {
  data: SessionItem[]
  meta: PaginationMeta
}

export type ClassOption = Pick<ClassItem, 'id' | 'name' | 'code' | 'branchId' | 'teacherId' | 'teacherName'>
