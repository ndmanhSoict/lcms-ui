export interface PaginationMeta {
  totalItems: number
  totalPages: number
  currentPage: number
  limit: number
}

export interface ClassroomItem {
  id: string
  branchId: string
  code: string
  capacity: number
  detail: string
  isActive: boolean
  createdAt?: string
}

export interface ClassroomFormValues {
  code: string
  capacity: string
  detail: string
  isActive: boolean
}

export interface ClassroomListResult {
  data: ClassroomItem[]
  meta: PaginationMeta
}
