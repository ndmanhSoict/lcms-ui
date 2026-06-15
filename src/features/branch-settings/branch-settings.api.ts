import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type { BranchSettings, BranchSettingsForm, SessionSlot } from './types'

interface BranchSettingsDto {
  _id?: string
  id?: string
  branchCode?: string
  code?: string
  name?: string
  address?: string | null
  phone?: string | null
  email?: string | null
  timezone?: string
  defaultFeePerSession?: number | null
  defaultSessionSlots?: SessionSlot[]
  isActive?: boolean
  updatedAt?: string
}

function normalizeBranchSettings(data: BranchSettingsDto): BranchSettings {
  return {
    id: data._id ?? data.id ?? '',
    code: data.branchCode ?? data.code ?? '',
    name: data.name ?? '',
    address: data.address ?? '',
    phone: data.phone ?? '',
    email: data.email ?? '',
    timezone: data.timezone ?? 'Asia/Ho_Chi_Minh',
    defaultFeePerSession:
      typeof data.defaultFeePerSession === 'number' ? data.defaultFeePerSession : null,
    defaultSessionSlots: Array.isArray(data.defaultSessionSlots)
      ? data.defaultSessionSlots.map((slot) => ({
          name: slot.name ?? '',
          startTime: slot.startTime ?? '',
          endTime: slot.endTime ?? '',
        }))
      : [],
    isActive: Boolean(data.isActive),
    updatedAt: data.updatedAt,
  }
}

export async function getBranchSettings(branchId: string) {
  const { data } = await api.get<ApiResponse<BranchSettingsDto>>(`/branch/${branchId}`)
  if (!data.data) throw new Error(data.message || 'Không tải được thông tin cơ sở.')
  return normalizeBranchSettings(data.data)
}

export async function updateBranchSettings(branchId: string, values: BranchSettingsForm) {
  const feeText = values.defaultFeePerSession.trim()
  const payload = {
    name: values.name.trim(),
    address: values.address.trim(),
    phone: values.phone.trim(),
    email: values.email.trim().toLowerCase(),
    timezone: values.timezone,
    defaultFeePerSession: feeText ? Number(feeText) : null,
    defaultSessionSlots: values.defaultSessionSlots.map((slot) => ({
      name: slot.name.trim(),
      startTime: slot.startTime,
      endTime: slot.endTime,
    })),
  }

  const { data } = await api.patch<ApiResponse<BranchSettingsDto>>(
    `/branch/${branchId}`,
    payload,
  )
  if (!data.data) throw new Error(data.message || 'Không cập nhật được thông tin cơ sở.')
  return normalizeBranchSettings(data.data)
}
