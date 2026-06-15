export interface Branch {
  id: string
  code: string
  name: string
  address: string
  phone: string
  email: string
  ownerId: string | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface BranchListParams {
  page?: number
  limit?: number
  search?: string
}

export interface BranchListMeta {
  totalItems: number
  totalPages: number
  currentPage: number
  limit: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

export interface BranchListResponse {
  data: Branch[]
  meta: BranchListMeta
}

export interface BranchFormValues {
  name: string
  code: string
  address: string
  phone: string
  email: string
}

export interface CreateBranchValues {
  ownerEmail: string
  password: string
}

export interface BranchOwnerOverview {
  id: string
  fullName: string
  email: string
  phone: string
  isActive: boolean
}

export interface BranchOverview {
  id: string
  code: string
  name: string
  owner: BranchOwnerOverview | null
  contact: {
    email: string
    phone: string
    address: string
  }
  status: {
    isActive: boolean
    deletedAt: string | null
  }
  settings: {
    timezone: string
    defaultFeePerSession: number
    defaultSessionSlots: unknown[]
    rooms: unknown[]
  }
  memberSummary: {
    totalMembers: number
    totalAccounts: number
    active: number
    inactive: number
  }
  classSummary: {
    total: number
    byStatus: Record<string, number>
  }
  financeSummary: {
    revenueThisMonth: number
    invoicesTotal: number
    invoicesByStatus: Record<string, number>
  }
  createdAt?: string
  updatedAt?: string
  asOf?: string
}
