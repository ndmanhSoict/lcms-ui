import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  Branch,
  CreateBranchValues,
  BranchFormValues,
  BranchListMeta,
  BranchListParams,
  BranchListResponse,
  BranchOverview,
} from './types'

interface BranchDto {
  _id?: string
  id?: string
  code?: string
  branchCode?: string
  name?: string
  address?: string
  phone?: string
  email?: string
  ownerId?: string | null
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

interface BranchOverviewDto {
  branch_id?: string
  branch_code?: string
  name?: string
  owner?: {
    _id?: string
    full_name?: string
    fullName?: string
    email?: string
    phone?: string
    is_active?: boolean
    isActive?: boolean
  } | null
  contact?: {
    email?: string
    phone?: string
    address?: string
  }
  status?: {
    is_active?: boolean
    deleted_at?: string | null
  }
  settings?: {
    timezone?: string
    default_fee_per_session?: number
    defaultFeePerSession?: number
    default_session_slots?: unknown[]
    defaultSessionSlots?: unknown[]
    rooms?: unknown[]
  }
  member_summary?: {
    total_members?: number
    total_accounts?: number
    by_status?: {
      active?: number
      inactive?: number
    }
  }
  class_summary?: {
    total?: number
    by_status?: Record<string, number>
  }
  finance_summary?: {
    revenue_this_month?: number
    invoices_total?: number
    invoices_by_status?: Record<string, number>
  }
  created_at?: string
  updated_at?: string
  as_of?: string
}

interface BackendListMeta {
  totalItems?: number
  totalPages?: number
  currentPage?: number
  limit?: number
  hasNextPage?: boolean
  hasPrevPage?: boolean
  total?: number
  total_pages?: number
  page?: number
}

interface BranchListApiResponse extends ApiResponse<BranchDto[]> {
  meta?: BackendListMeta
}

function toNumber(value: number | undefined) {
  return Number(value ?? 0)
}

function normalizeBranch(item: BranchDto): Branch {
  return {
    id: item._id ?? item.id ?? '',
    code: item.branchCode ?? item.code ?? '',
    name: item.name ?? 'Cơ sở chưa đặt tên',
    address: item.address ?? '',
    phone: item.phone ?? '',
    email: item.email ?? '',
    ownerId: item.ownerId ?? null,
    isActive: Boolean(item.isActive),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

function normalizeMeta(
  meta: BackendListMeta | undefined,
  params: BranchListParams
): BranchListMeta {
  const limit = meta?.limit ?? params.limit ?? 50
  const totalItems = meta?.totalItems ?? meta?.total ?? 0
  const totalPages = meta?.totalPages ?? meta?.total_pages ?? 1
  const currentPage = meta?.currentPage ?? meta?.page ?? params.page ?? 1

  return {
    totalItems,
    totalPages,
    currentPage,
    limit,
    hasNextPage: meta?.hasNextPage ?? currentPage < totalPages,
    hasPrevPage: meta?.hasPrevPage ?? currentPage > 1,
  }
}

function normalizeOverview(data: BranchOverviewDto): BranchOverview {
  return {
    id: data.branch_id ?? '',
    code: data.branch_code ?? '',
    name: data.name ?? 'Cơ sở chưa đặt tên',
    owner: data.owner
      ? {
          id: data.owner._id ?? '',
          fullName: data.owner.full_name ?? data.owner.fullName ?? '',
          email: data.owner.email ?? '',
          phone: data.owner.phone ?? '',
          isActive: Boolean(data.owner.is_active ?? data.owner.isActive),
        }
      : null,
    contact: {
      email: data.contact?.email ?? '',
      phone: data.contact?.phone ?? '',
      address: data.contact?.address ?? '',
    },
    status: {
      isActive: Boolean(data.status?.is_active),
      deletedAt: data.status?.deleted_at ?? null,
    },
    settings: {
      timezone: data.settings?.timezone ?? '',
      defaultFeePerSession: toNumber(
        data.settings?.default_fee_per_session ?? data.settings?.defaultFeePerSession
      ),
      defaultSessionSlots:
        data.settings?.default_session_slots ?? data.settings?.defaultSessionSlots ?? [],
      rooms: data.settings?.rooms ?? [],
    },
    memberSummary: {
      totalMembers: toNumber(data.member_summary?.total_members),
      totalAccounts: toNumber(data.member_summary?.total_accounts),
      active: toNumber(data.member_summary?.by_status?.active),
      inactive: toNumber(data.member_summary?.by_status?.inactive),
    },
    classSummary: {
      total: toNumber(data.class_summary?.total),
      byStatus: data.class_summary?.by_status ?? {},
    },
    financeSummary: {
      revenueThisMonth: toNumber(data.finance_summary?.revenue_this_month),
      invoicesTotal: toNumber(data.finance_summary?.invoices_total),
      invoicesByStatus: data.finance_summary?.invoices_by_status ?? {},
    },
    createdAt: data.created_at,
    updatedAt: data.updated_at,
    asOf: data.as_of,
  }
}

export async function getBranches(params: BranchListParams): Promise<BranchListResponse> {
  const { data } = await api.get<BranchListApiResponse>('/branch/all', { params })

  return {
    data: (data.data ?? []).map(normalizeBranch),
    meta: normalizeMeta(data.meta, params),
  }
}

export async function getBranchById(id: string) {
  const { data } = await api.get<ApiResponse<BranchDto>>(`/branch/${id}`)

  if (!data.data) {
    throw new Error(data.message || 'Không tìm thấy cơ sở')
  }

  return normalizeBranch(data.data)
}

export async function getBranchOverview(id: string) {
  const { data } = await api.get<ApiResponse<BranchOverviewDto>>(`/branch/${id}/overview`)

  if (!data.data) {
    throw new Error(data.message || 'Không tải được tổng quan cơ sở')
  }

  return normalizeOverview(data.data)
}

export async function createBranch(payload: CreateBranchValues) {
  const { data } = await api.post<ApiResponse<BranchDto>>('/branch/create-branch', payload)

  if (!data.data) {
    throw new Error(data.message || 'Không tạo được cơ sở')
  }

  return normalizeBranch(data.data)
}

export async function updateBranch(id: string, payload: Omit<BranchFormValues, 'code'>) {
  const { data } = await api.patch<ApiResponse<BranchDto>>(`/branch/${id}`, payload)

  if (!data.data) {
    throw new Error(data.message || 'Không cập nhật được cơ sở')
  }

  return normalizeBranch(data.data)
}

export async function toggleBranchActive(id: string) {
  await api.patch<ApiResponse>(`/branch/${id}/toggle-active`)
}

export async function updateBranchOwnerStatus(id: string, isActive: boolean) {
  const { data } = await api.patch<ApiResponse<{ isActive: boolean }>>(`/user/${id}/status`, {
    isActive,
  })

  return data.data?.isActive ?? isActive
}
