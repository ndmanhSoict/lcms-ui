import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { StudentScheduleMaterial, StudentScheduleSession } from './types'

type RawRecord = Record<string, unknown>

interface StudentScheduleDto {
  _id?: string
  id?: string
  classId?: string
  class_id?: string
  class?: RawRecord
  branch?: RawRecord
  branchId?: string
  branch_id?: string
  teacher?: RawRecord
  teacherId?: string
  teacher_id?: string
  sessionDate?: string
  session_date?: string
  startTime?: string
  start_time?: string
  endTime?: string
  end_time?: string
  topic?: string | null
  status?: string
  attendanceStatus?: string
  attendance_status?: string
  room?: string | RawRecord | null
  roomName?: string
  room_name?: string
  location?: string
  address?: string
  materials?: MaterialDto[]
}

interface MaterialDto {
  name?: string
  url?: string
  mimeType?: string
  mime_type?: string
  size?: number
  uploadedAt?: string
  uploaded_at?: string
}

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function record(value: unknown): RawRecord {
  return isRecord(value) ? value : {}
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeLocation(item: StudentScheduleDto) {
  const classInfo = record(item.class)
  const branch = record(item.branch)
  const room = record(item.room)

  return (
    firstText(
      item.location,
      item.address,
      item.roomName,
      item.room_name,
      item.room,
      room.name,
      room.code,
      classInfo.location,
      classInfo.roomName,
      classInfo.room_name,
      branch.address,
      branch.name,
    ) || 'Cơ sở học tập'
  )
}

function normalizeMaterial(item: MaterialDto): StudentScheduleMaterial {
  return {
    name: item.name || 'Tài liệu buổi học',
    url: item.url || '',
    mimeType: item.mimeType ?? item.mime_type,
    size: item.size,
    uploadedAt: item.uploadedAt ?? item.uploaded_at,
  }
}

function normalizeSession(item: StudentScheduleDto): StudentScheduleSession {
  const classInfo = record(item.class)
  const teacher = record(item.teacher)

  return {
    id: firstText(item.id, item._id),
    classId: firstText(item.classId, item.class_id, classInfo.id, classInfo._id),
    className:
      firstText(item.className, item.class_name, classInfo.name, classInfo.code) ||
      'Lớp chưa đặt tên',
    classCode: firstText(item.classCode, item.class_code, classInfo.code),
    subjectName:
      firstText(item.subjectName, item.subject_name, classInfo.subjectName, classInfo.subject_name) ||
      'Môn học',
    teacherName:
      firstText(item.teacherName, item.teacher_name, teacher.fullName, teacher.full_name) ||
      'Giáo viên',
    sessionDate: firstText(item.sessionDate, item.session_date),
    startTime: firstText(item.startTime, item.start_time),
    endTime: firstText(item.endTime, item.end_time),
    topic: firstText(item.topic) || 'Nội dung buổi học',
    status: firstText(item.status) || 'scheduled',
    attendanceStatus: firstText(item.attendanceStatus, item.attendance_status) || 'pending',
    location: normalizeLocation(item),
    materials: arrayValue(item.materials).map(normalizeMaterial),
  }
}

export async function getStudentSchedule(params: {
  studentId: string
  from: string
  to: string
}) {
  const { data } = await api.get<ApiResponse<StudentScheduleDto[]>>(
    `/students/${params.studentId}/schedule`,
    {
      params: {
        from: params.from,
        to: params.to,
      },
    },
  )

  return (data.data ?? [])
    .map(normalizeSession)
    .sort((a, b) =>
      `${a.sessionDate} ${a.startTime}`.localeCompare(`${b.sessionDate} ${b.startTime}`),
    )
}
