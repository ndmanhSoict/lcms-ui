import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  ParentFormValues,
  PeopleKind,
  PersonItem,
  PersonListResult,
  StaffFormValues,
  StudentFormValues,
  TeacherFormValues,
} from './types'

interface BackendMeta {
  totalItems?: number
  totalPages?: number
  currentPage?: number
  total?: number
  total_pages?: number
  page?: number
  limit?: number
}

interface ListResponse<T> extends ApiResponse<T[]> {
  meta?: BackendMeta
}

interface PersonDto {
  _id?: string
  id?: string
  fullName?: string
  full_name?: string
  email?: string
  phone?: string
  role?: PersonItem['role']
  branchId?: string
  branch_id?: string
  userCode?: string
  user_code?: string
  isActive?: boolean
  is_active?: boolean
  createdAt?: string
  created_at?: string
  dateOfBirth?: string
  date_of_birth?: string
  gender?: PersonItem['gender']
  teacherInfo?: {
    subjects?: string[]
    joinDate?: string
    join_date?: string
  }
  teacher_info?: {
    subjects?: string[]
    joinDate?: string
    join_date?: string
  }
  parentInfo?: {
    relationship?: PersonItem['relationship']
    studentIds?: unknown[]
    student_ids?: unknown[]
  }
  parent_info?: {
    relationship?: PersonItem['relationship']
    studentIds?: unknown[]
    student_ids?: unknown[]
  }
  studentInfo?: {
    schoolName?: string
    school_name?: string
    grade?: number
  }
  student_info?: {
    schoolName?: string
    school_name?: string
    grade?: number
  }
}

interface CreateStudentResponse {
  student?: PersonDto
  parent?: PersonDto
}

const endpointByKind: Record<PeopleKind, string> = {
  staffs: '/user/all',
  students: '/student/all',
  teachers: '/teachers',
  parents: '/parents',
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number) {
  const totalItems = meta?.totalItems ?? meta?.total ?? 0
  const totalPages = meta?.totalPages ?? meta?.total_pages ?? 1
  const currentPage = meta?.currentPage ?? meta?.page ?? page

  return {
    totalItems,
    totalPages,
    currentPage,
    limit: meta?.limit ?? limit,
  }
}

function normalizePerson(item: PersonDto, fallbackRole: PersonItem['role']): PersonItem {
  const teacherInfo = item.teacherInfo ?? item.teacher_info
  const parentInfo = item.parentInfo ?? item.parent_info
  const studentInfo = item.studentInfo ?? item.student_info
  const studentIds = (parentInfo?.studentIds ?? parentInfo?.student_ids ?? [])
    .map((student) => {
      if (typeof student === 'string') return student
      if (student && typeof student === 'object' && '_id' in student) {
        return String(student._id)
      }
      if (student && typeof student === 'object' && 'id' in student) {
        return String(student.id)
      }
      return ''
    })
    .filter(Boolean)

  return {
    id: item._id ?? item.id ?? '',
    fullName: item.fullName ?? item.full_name ?? 'Chưa đặt tên',
    email: item.email ?? '',
    phone: item.phone ?? '',
    role: String(item.role ?? fallbackRole).toUpperCase() as PersonItem['role'],
    branchId: item.branchId ?? item.branch_id ?? '',
    userCode: item.userCode ?? item.user_code ?? '',
    isActive: Boolean(item.isActive ?? item.is_active ?? true),
    createdAt: item.createdAt ?? item.created_at,
    dateOfBirth: item.dateOfBirth ?? item.date_of_birth,
    gender: item.gender,
    schoolName: studentInfo?.schoolName ?? studentInfo?.school_name,
    grade: studentInfo?.grade,
    subjects: teacherInfo?.subjects ?? [],
    joinDate: teacherInfo?.joinDate ?? teacherInfo?.join_date,
    relationship: parentInfo?.relationship,
    studentIds,
    studentCount: studentIds.length,
  }
}

function fallbackRole(kind: PeopleKind): PersonItem['role'] {
  if (kind === 'staffs') return 'STAFF'
  if (kind === 'teachers') return 'TEACHER'
  if (kind === 'parents') return 'PARENT'
  return 'STUDENT'
}

function cleanObject<T extends Record<string, unknown>>(payload: T): T {
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => {
      if (Array.isArray(value)) return value.length > 0
      return value !== '' && value !== undefined && value !== null
    })
  ) as T
}

function toIdArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item)).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  }
  return []
}

export async function getPeople(params: {
  kind: PeopleKind
  page: number
  limit: number
  search?: string
  isActive?: string
  subject?: string
  relationship?: string
}): Promise<PersonListResult> {
  const { data } = await api.get<ListResponse<PersonDto>>(endpointByKind[params.kind], {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.search || undefined,
      isActive: params.isActive || undefined,
      subject: params.subject || undefined,
      relationship: params.relationship || undefined,
      role: params.kind === 'staffs' ? 'staff' : undefined,
    },
  })

  return {
    data: (data.data ?? []).map((item) => normalizePerson(item, fallbackRole(params.kind))),
    meta: normalizeMeta(data.meta, params.page, params.limit),
  }
}

export async function createStudent(values: StudentFormValues, branchId: string) {
  const parentPayload = values.createParent
    ? cleanObject({
        fullName: values.parentFullName.trim(),
        email: values.parentEmail.trim(),
        phone: values.parentPhone.trim(),
        password: values.parentPassword,
        relationship: values.parentRelationship || undefined,
      })
    : undefined

  const studentPayload = cleanObject({
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    branchId,
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
    schoolName: values.schoolName.trim(),
    grade: values.grade ? Number(values.grade) : undefined,
    parent: parentPayload,
  })

  const { data } = await api.post<ApiResponse<CreateStudentResponse>>(
    '/student/create-student',
    studentPayload
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được học sinh.')

  return normalizePerson(data.data.student ?? {}, 'STUDENT')
}

export async function createStaff(values: StaffFormValues, branchId: string) {
  const payload = cleanObject({
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    branchId,
    role: 'staff',
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
  })

  const { data } = await api.post<ApiResponse<PersonDto>>('/user/create-user', payload)
  if (!data.data) throw new Error(data.message || 'Không tạo được nhân viên.')
  return normalizePerson(data.data, 'STAFF')
}

export async function updateStaff(id: string, values: StaffFormValues) {
  const payload = cleanObject({
    fullName: values.fullName.trim(),
    phone: values.phone.trim(),
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
  })

  const { data } = await api.patch<ApiResponse<PersonDto>>(`/user/${id}`, payload)
  if (!data.data) throw new Error(data.message || 'Không cập nhật được nhân viên.')
  return normalizePerson(data.data, 'STAFF')
}

export async function updateAccountStatus(id: string, isActive: boolean) {
  const { data } = await api.patch<ApiResponse<{ isActive: boolean }>>(`/user/${id}/status`, {
    isActive,
  })

  return data.data?.isActive ?? isActive
}

export async function updateStudent(id: string, values: StudentFormValues) {
  const payload = cleanObject({
    fullName: values.fullName.trim(),
    full_name: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    dateOfBirth: values.dateOfBirth,
    date_of_birth: values.dateOfBirth,
    schoolName: values.schoolName.trim(),
    grade: values.grade ? Number(values.grade) : undefined,
  })

  const { data } = await api.patch<ApiResponse<PersonDto>>(`/student/${id}`, payload)
  if (!data.data) throw new Error(data.message || 'Không cập nhật được học sinh.')
  return normalizePerson(data.data, 'STUDENT')
}

export async function createTeacher(values: TeacherFormValues) {
  const subjects = values.subjects
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  const payload = cleanObject({
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
    teacherInfo: cleanObject({
      subjects,
      joinDate: values.joinDate,
    }),
  })

  const { data } = await api.post<ApiResponse<PersonDto>>('/teachers', payload)
  if (!data.data) throw new Error(data.message || 'Không tạo được giáo viên.')
  return normalizePerson(data.data, 'TEACHER')
}

export async function createParent(values: ParentFormValues) {
  const parentInfo = {
    relationship: values.relationship || undefined,
    studentIds: toIdArray(values.studentIds),
  }

  const payload = cleanObject({
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
    parentInfo,
  })

  const { data } = await api.post<ApiResponse<PersonDto>>('/parents', payload)
  if (!data.data) throw new Error(data.message || 'Không tạo được phụ huynh.')
  return normalizePerson(data.data, 'PARENT')
}

export async function updateParent(id: string, values: ParentFormValues) {
  const parentInfo = {
    relationship: values.relationship || undefined,
    studentIds: toIdArray(values.studentIds),
  }

  const payload = cleanObject({
    fullName: values.fullName.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    dateOfBirth: values.dateOfBirth,
    gender: values.gender || undefined,
    parentInfo,
  })

  const { data } = await api.patch<ApiResponse<PersonDto>>(`/parents/${id}`, payload)
  if (!data.data) throw new Error(data.message || 'Không cập nhật được phụ huynh.')
  return normalizePerson(data.data, 'PARENT')
}

export async function getStudentOptions(search?: string) {
  const result = await getPeople({
    kind: 'students',
    page: 1,
    limit: 100,
    search,
  })
  return result.data
}
