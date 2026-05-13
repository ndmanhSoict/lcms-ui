import { api } from '@/lib/axios'
import type { ApiResponse, LoginRequest, LoginResponseData } from '@/types'
import { normalizeAuthUser } from '@/utils/auth'

export async function login(payload: LoginRequest) {
  const { data } = await api.post<ApiResponse<LoginResponseData>>('/auth/login', payload)

  if (!data.data) {
    throw new Error(data.message || 'Đăng nhập không thành công')
  }

  return {
    ...data.data,
    user: normalizeAuthUser(data.data.user),
  }
}
