import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { Teacher } from '@/types/models'
import type { TeacherOverviewData, TeacherSessionItem } from './types'

interface TeacherSessionDto {
  _id?: string
  id?: string
  classId?: string
  class_id?: string
  class?: {
    _id?: string
    id?: string
    name?: string
    code?: string
  }
  className?: string
  class_name?: string
  topic?: string | null
  sessionDate?: string
  session_date?: string
  startTime?: string
  start_time?: string
  endTime?: string
  end_time?: string
  status?: string
  attendanceStatus?: string
  attendance_status?: string
}

interface TeacherOverviewDto {
  profile?: Teacher | null
  class_summary?: {
    total?: number
    active?: number
    upcoming?: number
    completed?: number
    total_students?: number
  }
  schedule?: {
    today_sessions?: TeacherSessionDto[]
    upcoming_sessions?: TeacherSessionDto[]
    pending_attendance_count?: number
  }
  assignments?: {
    active?: number
    draft?: number
    due_soon?: number
    pending_submissions?: number
  }
  communication?: {
    unread_notifications?: number
    unread_messages?: number
  }
  as_of?: string
}

function toNumber(value: number | undefined) {
  return Number(value ?? 0)
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function firstText(...values: Array<string | null | undefined>) {
  return values.find((value) => Boolean(value?.trim()))?.trim() ?? ''
}

function normalizeSession(item: TeacherSessionDto): TeacherSessionItem {
  const className = firstText(
    item.className,
    item.class_name,
    item.class?.name,
    item.class?.code,
  )

  return {
    id: firstText(item.id, item._id),
    classId: firstText(item.classId, item.class_id, item.class?._id, item.class?.id),
    className: className || 'Lớp chưa đặt tên',
    topic: firstText(item.topic) || 'Nội dung buổi học',
    sessionDate: firstText(item.sessionDate, item.session_date),
    startTime: firstText(item.startTime, item.start_time),
    endTime: firstText(item.endTime, item.end_time),
    status: firstText(item.status) || 'scheduled',
    attendanceStatus: firstText(item.attendanceStatus, item.attendance_status) || 'pending',
  }
}

function normalizeTeacherOverview(data: TeacherOverviewDto | undefined): TeacherOverviewData {
  return {
    profile: data?.profile ?? null,
    classSummary: {
      total: toNumber(data?.class_summary?.total),
      active: toNumber(data?.class_summary?.active),
      upcoming: toNumber(data?.class_summary?.upcoming),
      completed: toNumber(data?.class_summary?.completed),
      totalStudents: toNumber(data?.class_summary?.total_students),
    },
    schedule: {
      todaySessions: arrayValue(data?.schedule?.today_sessions).map(normalizeSession),
      upcomingSessions: arrayValue(data?.schedule?.upcoming_sessions).map(normalizeSession),
      pendingAttendanceCount: toNumber(data?.schedule?.pending_attendance_count),
    },
    assignments: {
      active: toNumber(data?.assignments?.active),
      draft: toNumber(data?.assignments?.draft),
      dueSoon: toNumber(data?.assignments?.due_soon),
      pendingSubmissions: toNumber(data?.assignments?.pending_submissions),
    },
    communication: {
      unreadNotifications: toNumber(data?.communication?.unread_notifications),
      unreadMessages: toNumber(data?.communication?.unread_messages),
    },
    asOf: data?.as_of,
  }
}

export async function getTeacherOverview() {
  const { data } = await api.get<ApiResponse<TeacherOverviewDto>>('/teachers/my-overview')
  return normalizeTeacherOverview(data.data)
}
