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
  createdAt?: string
  created_at?: string
}

const EMPTY_META: PaginationMeta = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  limit: 10,
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number): PaginationMeta {
  return {
    totalItems: meta?.totalItems ?? meta?.total ?? 0,
    totalPages: meta?.totalPages ?? meta?.total_pages ?? 1,
    currentPage: meta?.currentPage ?? meta?.page ?? page,
    limit: meta?.limit ?? limit,
  }
}

function toClassOption(item: ClassItem): ClassOption {
  return {
    id: item.id,
    name: item.name,
    code: item.code,
    branchId: item.branchId,
    teacherId: item.teacherId,
    teacherName: item.teacherName,
  }
}

function normalizeSession(item: SessionDto, classOption?: ClassOption): SessionItem {
  return {
    id: item._id ?? item.id ?? '',
    classId: item.classId ?? item.class_id ?? classOption?.id ?? '',
    className: classOption?.name ?? 'Lớp chưa xác định',
    classCode: classOption?.code ?? '',
    branchId: item.branchId ?? item.branch_id ?? classOption?.branchId ?? '',
    teacherId: item.teacherId ?? item.teacher_id ?? classOption?.teacherId ?? '',
    teacherName: classOption?.teacherName ?? item.teacherId ?? item.teacher_id ?? '',
    sessionDate: item.sessionDate ?? item.session_date ?? '',
    startTime: item.startTime ?? item.start_time ?? '',
    endTime: item.endTime ?? item.end_time ?? '',
    topic: item.topic ?? '',
    status: item.status ?? 'scheduled',
    attendanceStatus: item.attendanceStatus ?? item.attendance_status ?? 'pending',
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
    data: (data.data ?? []).map((item) => normalizeSession(item, params.classOption)),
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
    `/classes/${values.classId}/sessions/${sessionId}`,
    toSessionPayload(values, classOption.branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không cập nhật được buổi học.')
  return normalizeSession(data.data, classOption)
}
