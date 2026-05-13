import { ROLE_HOME_ROUTE } from '@/constants/role'
import type { AuthUser, UserRole } from '@/types'

const ROLE_MAP: Record<string, UserRole> = {
  SYSTEM_OWNER: 'SYSTEM_OWNER',
  BRANCH_OWNER: 'BRANCH_OWNER',
  STAFF: 'STAFF',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  PARENT: 'PARENT',
  system_owner: 'SYSTEM_OWNER',
  branch_owner: 'BRANCH_OWNER',
  staff: 'STAFF',
  teacher: 'TEACHER',
  student: 'STUDENT',
  parent: 'PARENT',
}

interface AuthUserLike {
  id?: string
  _id?: string
  email: string
  role: string
  fullName: string
  branchId: string | null
}

export function normalizeUserRole(role: string): UserRole | null {
  return ROLE_MAP[role] ?? null
}

export function normalizeAuthUser(user: AuthUserLike): AuthUser {
  const role = normalizeUserRole(user.role)

  if (!role) {
    throw new Error(`Role không hợp lệ: ${user.role}`)
  }

  return {
    id: user.id ?? user._id ?? '',
    email: user.email,
    role,
    fullName: user.fullName,
    branchId: user.branchId,
  }
}

export function getRoleHomeRoute(role: string): string | null {
  const normalizedRole = normalizeUserRole(role)
  return normalizedRole ? ROLE_HOME_ROUTE[normalizedRole] : null
}
