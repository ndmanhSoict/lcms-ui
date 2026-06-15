import type { Gender, UserRole } from '@/types'

export interface ProfileUser {
  id: string
  fullName: string
  email: string
  phone: string
  role: UserRole
  branchId: string
  userCode: string
  avatarUrl: string
  dateOfBirth: string
  gender: Gender | ''
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface ProfileFormValues {
  fullName: string
  phone: string
  avatarUrl: string
  dateOfBirth: string
  gender: Gender | ''
}
