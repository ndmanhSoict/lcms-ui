import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'

export interface ChangePasswordPayload {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export async function changePassword(payload: ChangePasswordPayload) {
  await api.patch<ApiResponse>('/auth/change-password', payload)
}
