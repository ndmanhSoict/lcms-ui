import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { NotificationItem, NotificationListResult, NotificationMeta } from './types'

type RawRecord = Record<string, unknown>

interface BackendMeta {
  total?: number
  page?: number
  limit?: number
  total_pages?: number
  totalPages?: number
  totalItems?: number
  currentPage?: number
}

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: BackendMeta
}

interface NotificationDto {
  _id?: string
  id?: string
  userId?: string
  user_id?: string
  branchId?: string
  branch_id?: string
  type?: string
  title?: string
  body?: string
  content?: string
  message?: string
  isRead?: boolean
  is_read?: boolean
  read?: boolean
  readAt?: string | null
  read_at?: string | null
  createdAt?: string
  created_at?: string
}

function isRecord(value: unknown): value is RawRecord {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function booleanValue(...values: unknown[]) {
  const value = values.find((item) => typeof item === 'boolean')
  return typeof value === 'boolean' ? value : false
}

function numberValue(value: unknown, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number): NotificationMeta {
  const total = numberValue(meta?.total ?? meta?.totalItems)
  const totalPages = numberValue(meta?.total_pages ?? meta?.totalPages, Math.max(1, Math.ceil(total / limit)))

  return {
    total,
    page: numberValue(meta?.page ?? meta?.currentPage, page),
    limit: numberValue(meta?.limit, limit),
    totalPages,
  }
}

function normalizeNotification(item: unknown): NotificationItem {
  const raw = isRecord(item) ? (item as NotificationDto) : {}
  const body = firstText(raw.body, raw.message, raw.content)
  const title = firstText(raw.title) || body || 'Thông báo'

  return {
    id: firstText(raw.id, raw._id),
    userId: firstText(raw.userId, raw.user_id),
    branchId: firstText(raw.branchId, raw.branch_id),
    type: firstText(raw.type) || 'system',
    title,
    body,
    isRead: booleanValue(raw.isRead, raw.is_read, raw.read),
    readAt: firstText(raw.readAt, raw.read_at),
    createdAt: firstText(raw.createdAt, raw.created_at),
  }
}

export async function getNotifications(params?: {
  page?: number
  limit?: number
  isRead?: boolean
}): Promise<NotificationListResult> {
  const page = params?.page ?? 1
  const limit = params?.limit ?? 50
  const { data } = await api.get<ListResponse<NotificationDto>>('/notifications', {
    params: {
      page,
      limit,
      is_read: params?.isRead,
    },
  })

  return {
    data: (data.data ?? []).map(normalizeNotification),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function markNotificationAsRead(id: string) {
  await api.patch<ApiResponse>(`/notifications/${id}/read`)
}

export async function markAllNotificationsAsRead() {
  await api.patch<ApiResponse>('/notifications/read-all')
}
