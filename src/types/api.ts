export interface ApiResponse<T = undefined> {
  success: boolean
  message: string
  requestId: string
  timestamp: string
  data?: T
}

export interface ApiErrorResponse {
  success: false
  message: string
  code: string
  requestId: string
  timestamp: string
  details?: Record<string, unknown>
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  total_pages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta
}

export interface PaginationParams {
  page?: number
  limit?: number
}
