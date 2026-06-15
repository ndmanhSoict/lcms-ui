export interface SessionSlot {
  name: string
  startTime: string
  endTime: string
}

export interface BranchSettings {
  id: string
  code: string
  name: string
  address: string
  phone: string
  email: string
  timezone: string
  defaultFeePerSession: number | null
  defaultSessionSlots: SessionSlot[]
  isActive: boolean
  updatedAt?: string
}

export interface BranchSettingsForm {
  name: string
  address: string
  phone: string
  email: string
  timezone: string
  defaultFeePerSession: string
  defaultSessionSlots: SessionSlot[]
}
