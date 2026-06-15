import type { UserRole } from '@/types/auth'

export type PeopleKind = 'staffs' | 'students' | 'teachers' | 'parents'
export type Gender = 'male' | 'female' | 'other' | ''
export type Relationship = 'father' | 'mother' | 'guardian' | 'other' | ''

export interface PaginationMeta {
  totalItems: number
  totalPages: number
  currentPage: number
  limit: number
}

export interface PersonItem {
  id: string
  fullName: string
  email: string
  phone: string
  role: UserRole
  userCode: string
  branchId: string
  isActive: boolean
  createdAt?: string
  dateOfBirth?: string
  gender?: Exclude<Gender, ''>
  schoolName?: string
  grade?: number
  subjects: string[]
  joinDate?: string
  relationship?: Exclude<Relationship, ''>
  studentIds: string[]
  studentCount: number
}

export interface PersonListResult {
  data: PersonItem[]
  meta: PaginationMeta
}

export interface StudentFormValues {
  fullName: string
  email: string
  phone: string
  password: string
  dateOfBirth: string
  gender: Gender
  schoolName: string
  grade: string
  createParent: boolean
  parentFullName: string
  parentEmail: string
  parentPhone: string
  parentPassword: string
  parentRelationship: Relationship
}

export interface TeacherFormValues {
  fullName: string
  email: string
  phone: string
  password: string
  dateOfBirth: string
  gender: Gender
  subjects: string
  joinDate: string
}

export interface StaffFormValues {
  fullName: string
  email: string
  phone: string
  password: string
  dateOfBirth: string
  gender: Gender
}

export interface ParentFormValues {
  fullName: string
  email: string
  phone: string
  password: string
  dateOfBirth: string
  gender: Gender
  relationship: Relationship
  studentIds: string[]
}

export type PeopleFormValues =
  | StaffFormValues
  | StudentFormValues
  | TeacherFormValues
  | ParentFormValues
