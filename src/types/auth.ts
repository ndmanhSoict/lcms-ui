export type UserRole =
  | 'SYSTEM_OWNER'
  | 'BRANCH_OWNER'
  | 'STAFF'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
  fullName: string
  branchId: string | null
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponseData {
  user: AuthUser
  accessToken: string
  refreshToken: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface TokenResponseData {
  accessToken: string
  refreshToken: string
}
