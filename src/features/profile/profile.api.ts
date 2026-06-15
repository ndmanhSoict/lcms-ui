import { api } from '@/lib/axios'
import type { ApiResponse, Gender, UserRole } from '@/types'
import { normalizeUserRole } from '@/utils/auth'
import type { ProfileFormValues, ProfileUser } from './types'

interface ProfileDto {
  _id?: string
  id?: string
  fullName?: string
  full_name?: string
  email?: string
  phone?: string | null
  role?: string
  branchId?: string | null
  branch_id?: string | null
  userCode?: string | null
  user_code?: string | null
  avatarUrl?: string | null
  avatar_url?: string | null
  dateOfBirth?: string | null
  date_of_birth?: string | null
  gender?: Gender | null
  isActive?: boolean
  is_active?: boolean
  createdAt?: string
  created_at?: string
  updatedAt?: string
  updated_at?: string
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function firstText(...values: unknown[]) {
  return values.map(text).find(Boolean) ?? ''
}

function toDateInput(value?: string | null) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

function normalizeProfile(item: ProfileDto): ProfileUser {
  const role = normalizeUserRole(firstText(item.role)) ?? ('STAFF' as UserRole)

  return {
    id: firstText(item.id, item._id),
    fullName: firstText(item.fullName, item.full_name) || 'Người dùng',
    email: firstText(item.email),
    phone: firstText(item.phone),
    role,
    branchId: firstText(item.branchId, item.branch_id),
    userCode: firstText(item.userCode, item.user_code),
    avatarUrl: firstText(item.avatarUrl, item.avatar_url),
    dateOfBirth: toDateInput(item.dateOfBirth ?? item.date_of_birth),
    gender: item.gender ?? '',
    isActive: Boolean(item.isActive ?? item.is_active ?? true),
    createdAt: item.createdAt ?? item.created_at,
    updatedAt: item.updatedAt ?? item.updated_at,
  }
}

function toPayload(values: ProfileFormValues) {
  return {
    fullName: values.fullName.trim(),
    phone: values.phone.trim() || null,
    avatarUrl: values.avatarUrl.trim() || null,
    dateOfBirth: values.dateOfBirth || null,
    gender: values.gender || null,
  }
}

export async function getMyProfile() {
  const { data } = await api.get<ApiResponse<ProfileDto>>('/user/me')
  if (!data.data) throw new Error(data.message || 'Không tải được hồ sơ cá nhân.')
  return normalizeProfile(data.data)
}

export async function updateMyProfile(values: ProfileFormValues) {
  const { data } = await api.patch<ApiResponse<ProfileDto>>('/user/me', toPayload(values))
  if (!data.data) throw new Error(data.message || 'Không cập nhật được hồ sơ cá nhân.')
  return normalizeProfile(data.data)
}
