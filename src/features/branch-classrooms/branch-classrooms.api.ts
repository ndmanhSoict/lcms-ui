import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { ClassroomFormValues, ClassroomItem, ClassroomListResult, PaginationMeta } from './types'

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

interface ClassroomDto {
  _id?: string
  id?: string
  branchId?: string
  branch_id?: string
  code?: string
  capacity?: number
  detail?: string
  description?: string
  isActive?: boolean
  is_active?: boolean
  createdAt?: string
  created_at?: string
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number): PaginationMeta {
  return {
    totalItems: meta?.totalItems ?? meta?.total ?? 0,
    totalPages: meta?.totalPages ?? meta?.total_pages ?? 1,
    currentPage: meta?.currentPage ?? meta?.page ?? page,
    limit: meta?.limit ?? limit,
  }
}

export function normalizeClassroom(item: ClassroomDto): ClassroomItem {
  return {
    id: item._id ?? item.id ?? '',
    branchId: item.branchId ?? item.branch_id ?? '',
    code: item.code ?? '',
    capacity: Number(item.capacity ?? 0),
    detail: item.detail ?? item.description ?? '',
    isActive: Boolean(item.isActive ?? item.is_active ?? true),
    createdAt: item.createdAt ?? item.created_at,
  }
}

function toPayload(values: ClassroomFormValues, branchId?: string) {
  return {
    branchId,
    code: values.code.trim().toUpperCase(),
    capacity: Number(values.capacity || 0),
    detail: values.detail.trim() || undefined,
    isActive: values.isActive,
  }
}

export async function getClassrooms(params: {
  page: number
  limit: number
  search?: string
  isActive?: string
}): Promise<ClassroomListResult> {
  const { data } = await api.get<ListResponse<ClassroomDto>>('/classrooms', {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.search || undefined,
      isActive: params.isActive || undefined,
    },
  })

  return {
    data: (data.data ?? []).map(normalizeClassroom),
    meta: normalizeMeta(data.meta, params.page, params.limit),
  }
}

export async function getClassroomOptions(search?: string) {
  const result = await getClassrooms({
    page: 1,
    limit: 100,
    search,
    isActive: 'true',
  })
  return result.data
}

export async function createClassroom(values: ClassroomFormValues, branchId?: string) {
  const { data } = await api.post<ApiResponse<ClassroomDto>>('/classrooms', toPayload(values, branchId))
  if (!data.data) throw new Error(data.message || 'Không tạo được phòng học.')
  return normalizeClassroom(data.data)
}

export async function updateClassroom(id: string, values: ClassroomFormValues) {
  const { data } = await api.patch<ApiResponse<ClassroomDto>>(`/classrooms/${id}`, toPayload(values))
  if (!data.data) throw new Error(data.message || 'Không cập nhật được phòng học.')
  return normalizeClassroom(data.data)
}

export async function deleteClassroom(id: string) {
  await api.delete<ApiResponse>(`/classrooms/${id}`)
}
