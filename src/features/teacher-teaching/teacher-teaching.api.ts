import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import {
  getClassById,
  getClasses,
  getClassStudents,
} from '@/features/branch-classes/branch-classes.api'
import type { ClassItem, ClassStudent, PaginationMeta } from '@/features/branch-classes/types'
import type {
  ClassOption,
  SessionMaterial,
  SessionFormValues,
  SessionItem,
  SessionListResult,
} from '@/features/branch-sessions/types'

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

interface UploadMaterialResponse {
  material?: MaterialDto
  session?: SessionDto
}

const EMPTY_META: PaginationMeta = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 50,
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number): PaginationMeta {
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

function toClassOption(item: ClassItem): ClassOption {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    branchId: item.branchId,
    teacherId: item.teacherId,
    teacherName: item.teacherName,
    roomId: item.roomId,
    roomCode: item.roomCode,
    roomCapacity: item.roomCapacity,
  }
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

function toSessionPayload(values: SessionFormValues, branchId?: string) {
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

export async function getTeacherClasses(params: {
  teacherId: string
  page: number
  limit: number
  search?: string
  status?: string
}) {
  return getClasses({
    page: params.page,
    limit: params.limit,
    search: params.search,
    status: params.status,
    teacherId: params.teacherId,
  })
}

export async function getTeacherClassOptions(teacherId: string): Promise<ClassOption[]> {
  const result = await getTeacherClasses({
    teacherId,
    page: 1,
    limit: 100,
    status: 'active',
  })
  return result.data.map(toClassOption)
}

export async function getTeacherClassById(classId: string, teacherId: string) {
  const item = await getClassById(classId)
  if (item.teacherId && item.teacherId !== teacherId) {
    throw new Error('Bạn không có quyền xem lớp học này.')
  }
  return item
}

export async function getTeacherClassStudents(classId: string): Promise<ClassStudent[]> {
  const result = await getClassStudents(classId, 1, 100)
  return result.data
}

export async function getTeacherClassSessions(params: {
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

export async function getTeacherSessions(params: {
  teacherId: string
  page: number
  limit: number
  classId?: string
  from?: string
  to?: string
}): Promise<SessionListResult> {
  const classes = await getTeacherClassOptions(params.teacherId)
  const selectedClasses = params.classId
    ? classes.filter((item) => item.id === params.classId)
    : classes

  if (selectedClasses.length === 0) {
    return { data: [], meta: { ...EMPTY_META, limit: params.limit } }
  }

  const results = await Promise.all(
    selectedClasses.map((classOption) =>
      getTeacherClassSessions({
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

  return {
    data: allSessions.slice(start, start + params.limit),
    meta: {
      totalItems: allSessions.length,
      totalPages: Math.max(1, Math.ceil(allSessions.length / params.limit)),
      currentPage: params.page,
      limit: params.limit,
    },
  }
}

export async function getTeacherSessionById(teacherId: string, sessionId: string) {
  const classes = await getTeacherClassOptions(teacherId)
  const results = await Promise.all(
    classes.map((classOption) =>
      getTeacherClassSessions({ classOption, page: 1, limit: 100 }),
    ),
  )
  const session = results.flatMap((result) => result.data).find((item) => item.id === sessionId)
  if (!session) throw new Error('Không tìm thấy buổi học.')
  return session
}

export async function createTeacherSession(values: SessionFormValues, classOption: ClassOption) {
  const { data } = await api.post<ApiResponse<SessionDto>>(
    `/classes/${values.classId}/sessions`,
    toSessionPayload(values, classOption.branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được buổi học.')
  return normalizeSession(data.data, classOption)
}

export async function updateTeacherSession(
  sessionId: string,
  values: SessionFormValues,
  classOption: ClassOption,
) {
  const { data } = await api.patch<ApiResponse<SessionDto>>(
    `/sessions/${sessionId}`,
    toSessionPayload(values, classOption.branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không cập nhật được buổi học.')
  return normalizeSession(data.data, classOption)
}

export async function uploadTeacherSessionMaterial(params: {
  sessionId: string
  file: File
  name?: string
}) {
  const formData = new FormData()
  formData.append('file', params.file)
  if (params.name?.trim()) formData.append('name', params.name.trim())

  const { data } = await api.post<ApiResponse<UploadMaterialResponse>>(
    `/sessions/${params.sessionId}/materials`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  )

  if (!data.data?.material) throw new Error(data.message || 'Không tải được tài liệu.')
  return normalizeMaterial(data.data.material)
}
