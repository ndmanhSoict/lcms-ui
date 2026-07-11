import type { ClassItem, PaginationMeta } from '@/features/branch-classes/types'

export type SessionStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'
export type AttendanceStatus = 'pending' | 'submitted'

export interface SessionMaterial {
  name: string
  url: string
  mimeType?: string
  size?: number
  uploadedAt?: string
}

export interface SessionItem {
  id: string
  classId: string
  className: string
  classCode: string
  branchId: string
  teacherId: string
  teacherName: string
  roomId: string
  roomCode: string
  roomCapacity: number
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
  status: SessionStatus
  attendanceStatus: AttendanceStatus
  materials: SessionMaterial[]
  createdAt?: string
}

export interface SessionFormValues {
  classId: string
  roomId: string
  sessionDate: string
  startTime: string
  endTime: string
  topic: string
  status: SessionStatus
}

export interface SessionListResult {
  data: SessionItem[]
  meta: PaginationMeta
  summary: {
    total: number
    scheduled: number
    completed: number
    pendingAttendance: number
  }
}

export type ClassOption = Pick<
  ClassItem,
  'id' | 'name' | 'code' | 'branchId' | 'teacherId' | 'teacherName' | 'roomId' | 'roomCode' | 'roomCapacity'
>
