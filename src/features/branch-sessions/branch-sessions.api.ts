import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import { getClasses } from '@/features/branch-classes/branch-classes.api'
import type { ClassOption, SessionFormValues, SessionItem, SessionListResult, SessionMaterial } from './types'

interface BackendMeta {
  totalItems?: number
  totalPages?: number
  currentPage?: number
  total?: number
  total_pages?: number
  page?: number
  limit?: number
}

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: BackendMeta
}

interface SessionDto {
  _id?: string
  id?: string
  classId?: string
  class_id?: string
  branchId?: string
  branch_id?: string
  teacherId?: string
  teacher_id?: string
  roomId?: string | { _id?: string; code?: string; capacity?: number; detail?: string }
  room_id?: string
  roomSnapshot?: { code?: string; capacity?: number; detail?: string }
  room_snapshot?: { code?: string; capacity?: number; detail?: string }
  roomCode?: string
  room_code?: string
  sessionDate?: string
  session_date?: string
  startTime?: string
  start_time?: string
  endTime?: string
  end_time?: string
  topic?: string | null
  status?: SessionItem['status']
  attendanceStatus?: SessionItem['attendanceStatus']
  attendance_status?: SessionItem['attendanceStatus']
  materials?: MaterialDto[]
  createdAt?: string
  created_at?: string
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

const EMPTY_META = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 50,
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number) {
  return {
    totalItems: meta?.totalItems ?? meta?.total ?? 0,
    totalPages: meta?.totalPages ?? meta?.total_pages ?? 1,
    currentPage: meta?.currentPage ?? meta?.page ?? page,
    limit: meta?.limit ?? limit,
  }
}

function arrayValue<T>(value: T[] | undefined): T[] {
  return Array.isArray(value) ? value : []
}

function normalizeMaterial(item: MaterialDto): SessionMaterial {
  return {
    name: item.name || 'Tài liệu buổi học',
    url: item.url || '',
    mimeType: item.mimeType ?? item.mime_type,
    size: item.size,
    uploadedAt: item.uploadedAt ?? item.uploaded_at,
  }
}

function normalizeSession(item: SessionDto, classOption?: ClassOption): SessionItem {
  const room = typeof item.roomId === 'object' ? item.roomId : undefined
  const roomSnapshot = item.roomSnapshot ?? item.room_snapshot
  return {
    id: item._id ?? item.id ?? '',
    classId: item.classId ?? item.class_id ?? classOption?.id ?? '',
    className: classOption?.name ?? 'Lớp chưa xác định',
    classCode: classOption?.code ?? '',
    branchId: item.branchId ?? item.branch_id ?? classOption?.branchId ?? '',
    teacherId: item.teacherId ?? item.teacher_id ?? classOption?.teacherId ?? '',
    teacherName: classOption?.teacherName ?? item.teacherId ?? item.teacher_id ?? '',
    roomId: (typeof item.roomId === 'string' ? item.roomId : item.room_id) ?? room?._id ?? classOption?.roomId ?? '',
    roomCode: room?.code ?? roomSnapshot?.code ?? item.roomCode ?? item.room_code ?? classOption?.roomCode ?? '',
    roomCapacity: Number(room?.capacity ?? roomSnapshot?.capacity ?? classOption?.roomCapacity ?? 0),
    sessionDate: item.sessionDate ?? item.session_date ?? '',
    startTime: item.startTime ?? item.start_time ?? '',
    endTime: item.endTime ?? item.end_time ?? '',
    topic: item.topic ?? '',
    status: item.status ?? 'scheduled',
    attendanceStatus: item.attendanceStatus ?? item.attendance_status ?? 'pending',
    materials: arrayValue(item.materials).map(normalizeMaterial),
    createdAt: item.createdAt ?? item.created_at,
  }
}

function toPayload(values: SessionFormValues, branchId?: string) {
  return {
    branchId,
    branch_id: branchId,
    classId: values.classId,
    class_id: values.classId,
    sessionDate: values.sessionDate,
    session_date: values.sessionDate,
    startTime: values.startTime,
    start_time: values.startTime,
    endTime: values.endTime,
    end_time: values.endTime,
    roomId: values.roomId,
    room_id: values.roomId,
    topic: values.topic.trim() || undefined,
    status: values.status || undefined,
  }
}

export async function getClassOptions(): Promise<ClassOption[]> {
  const result = await getClasses({ page: 1, limit: 100, status: 'active' })
  return result.data.map((item) => ({
    id: item.id,
    name: item.name,
    code: item.code,
    branchId: item.branchId,
    teacherId: item.teacherId,
    teacherName: item.teacherName,
    roomId: item.roomId,
    roomCode: item.roomCode,
    roomCapacity: item.roomCapacity,
  }))
}

export async function getClassSessions(params: {
  classOption: ClassOption
  page?: number
  limit?: number
  from?: string
  to?: string
}): Promise<SessionListResult> {
  const page = params.page ?? 1
  const limit = params.limit ?? 100
  const { data } = await api.get<ListResponse<SessionDto>>(
    `/classes/${params.classOption.id}/sessions`,
    {
      params: {
        page,
        limit,
        from: params.from || undefined,
        to: params.to || undefined,
      },
    },
  )

  return {
    data: arrayValue(data.data).map((item) => normalizeSession(item, params.classOption)),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function getSessions(params: {
  page: number
  limit: number
  classId?: string
  from?: string
  to?: string
}): Promise<SessionListResult> {
  const classes = await getClassOptions()
  const selectedClasses = params.classId
    ? classes.filter((item) => item.id === params.classId)
    : classes

  if (selectedClasses.length === 0) {
    return {
      data: [],
      meta: { ...EMPTY_META, limit: params.limit },
      summary: { total: 0, scheduled: 0, completed: 0, pendingAttendance: 0 },
    }
  }

  const results = await Promise.all(
    selectedClasses.map((classOption) =>
      getClassSessions({
        classOption,
        page: 1,
        limit: 100,
        from: params.from,
        to: params.to,
      }),
    ),
  )
  const allSessions = results
    .flatMap((result) => result.data)
    .sort((a, b) => `${b.sessionDate} ${b.startTime}`.localeCompare(`${a.sessionDate} ${a.startTime}`))

  const start = (params.page - 1) * params.limit
  const paged = allSessions.slice(start, start + params.limit)
  const summary = allSessions.reduce(
    (acc, session) => {
      acc.total += 1
      if (session.status === 'scheduled') acc.scheduled += 1
      if (session.status === 'completed') acc.completed += 1
      if (session.attendanceStatus === 'pending') acc.pendingAttendance += 1
      return acc
    },
    { total: 0, scheduled: 0, completed: 0, pendingAttendance: 0 },
  )

  return {
    data: paged,
    meta: {
      totalItems: allSessions.length,
      totalPages: Math.max(1, Math.ceil(allSessions.length / params.limit)),
      currentPage: params.page,
      limit: params.limit,
    },
    summary,
  }
}

export async function getSessionById(sessionId: string) {
  const classes = await getClassOptions()
  const results = await Promise.all(
    classes.map((classOption) => getClassSessions({ classOption, page: 1, limit: 100 })),
  )
  const session = results.flatMap((result) => result.data).find((item) => item.id === sessionId)
  if (!session) throw new Error('Không tìm thấy buổi học.')
  return session
}

export async function createSession(values: SessionFormValues, classOption: ClassOption) {
  const { data } = await api.post<ApiResponse<SessionDto>>(
    `/classes/${values.classId}/sessions`,
    toPayload(values, classOption.branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được buổi học.')
  return normalizeSession(data.data, classOption)
}

export async function updateSession(sessionId: string, values: SessionFormValues, classOption: ClassOption) {
  const { data } = await api.patch<ApiResponse<SessionDto>>(
    `/sessions/${sessionId}`,
    toPayload(values, classOption.branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không cập nhật được buổi học.')
  return normalizeSession(data.data, classOption)
}
