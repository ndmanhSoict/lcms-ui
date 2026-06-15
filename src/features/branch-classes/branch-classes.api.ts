import { api } from '@/lib/axios'
import type { ApiResponse } from '@/types'
import type {
  ClassFormValues,
  ClassItem,
  ClassSession,
  ClassStudent,
  PaginationMeta,
  SessionFormValues,
  WeeklyScheduleSlot,
  UserOption,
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

interface ClassDto {
  _id?: string
  id?: string
  name?: string
  code?: string
  classCode?: string
  class_code?: string
  branchId?: string
  branch_id?: string
  teacherId?: string | { _id?: string; fullName?: string; full_name?: string; email?: string }
  teacher_id?: string
  teacher?: { _id?: string; fullName?: string; full_name?: string; email?: string }
  roomId?: string | { _id?: string; code?: string; capacity?: number; detail?: string }
  room_id?: string
  roomSnapshot?: { code?: string; capacity?: number; detail?: string }
  room_snapshot?: { code?: string; capacity?: number; detail?: string }
  roomCode?: string
  room_code?: string
  subjectName?: string
  subject_name?: string
  subject?: {
    name?: string
    subjectName?: string
    code?: string
  }
  classType?: 'course' | 'ongoing'
  class_type?: 'course' | 'ongoing'
  status?: 'active' | 'closed'
  studentCount?: number
  student_count?: number
  maxStudents?: number
  max_students?: number
  schedule?: string
  weeklySchedule?: WeeklyScheduleSlot[]
  weekly_schedule?: WeeklyScheduleSlot[]
  startDate?: string
  start_date?: string
  endDate?: string
  end_date?: string
  courseInfo?: {
    startDate?: string
    endDate?: string
    totalSessions?: number
    completedSessions?: number
    feePerCourse?: number
  }
  course_info?: {
    startDate?: string
    endDate?: string
    totalSessions?: number
    completedSessions?: number
    feePerCourse?: number
  }
  tuitionFee?: number
  tuition_fee?: number
  createdAt?: string
}

interface UserDto {
  _id?: string
  id?: string
  fullName?: string
  full_name?: string
  email?: string
  phone?: string
  userCode?: string
  user_code?: string
  isActive?: boolean
  is_active?: boolean
}

interface ClassStudentDto {
  _id?: string
  classId?: string
  class_id?: string
  branchId?: string
  branch_id?: string
  enrolledAt?: string
  enrolled_at?: string
  leftAt?: string | null
  left_at?: string | null
  leftReason?: string | null
  left_reason?: string | null
  studentId?: UserDto
  student?: UserDto
}

interface SessionDto {
  _id?: string
  id?: string
  classId?: string
  class_id?: string
  branchId?: string
  branch_id?: string
  teacherId?: string
  teacher_id?: string
  sessionDate?: string
  session_date?: string
  startTime?: string
  start_time?: string
  endTime?: string
  end_time?: string
  topic?: string | null
  status?: ClassSession['status']
  attendanceStatus?: ClassSession['attendanceStatus']
  attendance_status?: ClassSession['attendanceStatus']
  createdAt?: string
}

function toNumber(value: number | string | undefined) {
  return Number(value ?? 0)
}

const DAY_LABELS: Record<number, string> = {
  0: 'CN',
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
}

function formatWeeklySchedule(slots: WeeklyScheduleSlot[] = []) {
  if (!slots.length) return ''
  const sorted = [...slots].sort((a, b) => a.dayOfWeek - b.dayOfWeek)
  return sorted
    .map((slot) => `${DAY_LABELS[slot.dayOfWeek] ?? `Thứ ${slot.dayOfWeek}`} · ${slot.startTime}-${slot.endTime}`)
    .join(', ')
}

function normalizeMeta(meta: BackendMeta | undefined, page: number, limit: number): PaginationMeta {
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

function getTeacherId(item: ClassDto) {
  if (typeof item.teacherId === 'object') return item.teacherId._id ?? ''
  return item.teacherId ?? item.teacher_id ?? item.teacher?._id ?? ''
}

function getRoomId(item: ClassDto) {
  if (typeof item.roomId === 'object') return item.roomId._id ?? ''
  return item.roomId ?? item.room_id ?? ''
}

function normalizeClass(item: ClassDto): ClassItem {
  const teacher =
    typeof item.teacherId === 'object' ? item.teacherId : item.teacher
  const room = typeof item.roomId === 'object' ? item.roomId : undefined
  const roomSnapshot = item.roomSnapshot ?? item.room_snapshot
  const weeklySchedule = item.weeklySchedule ?? item.weekly_schedule ?? []
  const courseInfo = item.courseInfo ?? item.course_info

  return {
    id: item._id ?? item.id ?? '',
    name: item.name ?? 'Lớp chưa đặt tên',
    code: item.classCode ?? item.class_code ?? item.code ?? '',
    branchId: item.branchId ?? item.branch_id ?? '',
    teacherId: getTeacherId(item),
    teacherName: teacher?.fullName ?? teacher?.full_name,
    roomId: getRoomId(item),
    roomCode: room?.code ?? roomSnapshot?.code ?? item.roomCode ?? item.room_code ?? '',
    roomCapacity: toNumber(room?.capacity ?? roomSnapshot?.capacity),
    subjectName: item.subject?.name ?? item.subject?.subjectName ?? item.subjectName ?? item.subject_name ?? '',
    classType: item.classType ?? item.class_type ?? 'ongoing',
    status: item.status ?? 'active',
    studentCount: toNumber(item.studentCount ?? item.student_count),
    maxStudents: toNumber(item.maxStudents ?? item.max_students),
    schedule: item.schedule ?? formatWeeklySchedule(weeklySchedule),
    startDate: item.startDate ?? item.start_date ?? courseInfo?.startDate,
    endDate: item.endDate ?? item.end_date ?? courseInfo?.endDate,
    tuitionFee: toNumber(item.tuitionFee ?? item.tuition_fee),
    weeklySchedule,
    createdAt: item.createdAt,
  }
}

function normalizeUser(item: UserDto): UserOption {
  return {
    id: item._id ?? item.id ?? '',
    fullName: item.fullName ?? item.full_name ?? 'Chưa đặt tên',
    email: item.email ?? '',
    phone: item.phone,
    userCode: item.userCode ?? item.user_code,
    isActive: Boolean(item.isActive ?? item.is_active ?? true),
  }
}

function normalizeClassStudent(item: ClassStudentDto): ClassStudent {
  return {
    enrollmentId: item._id ?? '',
    classId: item.classId ?? item.class_id ?? '',
    branchId: item.branchId ?? item.branch_id ?? '',
    enrolledAt: item.enrolledAt ?? item.enrolled_at,
    leftAt: item.leftAt ?? item.left_at ?? null,
    leftReason: item.leftReason ?? item.left_reason ?? null,
    student: normalizeUser(item.studentId ?? item.student ?? {}),
  }
}

function normalizeSession(item: SessionDto): ClassSession {
  return {
    id: item._id ?? item.id ?? '',
    classId: item.classId ?? item.class_id ?? '',
    branchId: item.branchId ?? item.branch_id ?? '',
    teacherId: item.teacherId ?? item.teacher_id ?? '',
    sessionDate: item.sessionDate ?? item.session_date ?? '',
    startTime: item.startTime ?? item.start_time ?? '',
    endTime: item.endTime ?? item.end_time ?? '',
    topic: item.topic ?? null,
    status: item.status ?? 'scheduled',
    attendanceStatus: item.attendanceStatus ?? item.attendance_status ?? 'pending',
    createdAt: item.createdAt,
  }
}

function toClassPayload(values: ClassFormValues, branchId: string) {
  const subjectName = values.subjectName.trim()
  const weeklySchedule = values.scheduleDays.map((dayOfWeek) => ({
    dayOfWeek,
    startTime: values.startTime,
    endTime: values.endTime,
    roomId: values.roomId,
  }))
  const schedule = formatWeeklySchedule(weeklySchedule)
  const tuitionFee = Number(values.tuitionFee || 0)

  return {
    branchId,
    branch_id: branchId,
    classCode: values.code.trim(),
    class_code: values.code.trim(),
    name: values.name.trim(),
    classType: values.classType,
    class_type: values.classType,
    subject: {
      name: subjectName,
    },
    teacherId: values.teacherId,
    teacher_id: values.teacherId,
    roomId: values.roomId,
    room_id: values.roomId,
    subjectName,
    subject_name: subjectName,
    maxStudents: values.maxStudents ? Number(values.maxStudents) : undefined,
    max_students: values.maxStudents ? Number(values.maxStudents) : undefined,
    schedule,
    weeklySchedule,
    weekly_schedule: weeklySchedule,
    studentIds: values.studentIds,
    student_ids: values.studentIds,
    startDate: values.startDate || undefined,
    start_date: values.startDate || undefined,
    endDate: values.endDate || undefined,
    end_date: values.endDate || undefined,
    courseInfo: values.classType === 'course'
      ? {
          startDate: values.startDate,
          endDate: values.endDate,
          totalSessions: 0,
          completedSessions: 0,
          feePerCourse: tuitionFee,
        }
      : undefined,
    course_info: values.classType === 'course'
      ? {
          startDate: values.startDate,
          endDate: values.endDate,
          totalSessions: 0,
          completedSessions: 0,
          feePerCourse: tuitionFee,
        }
      : undefined,
    ongoingInfo: values.classType === 'ongoing'
      ? {
          feePerSession: tuitionFee,
          billingCycle: 'monthly',
        }
      : undefined,
    ongoing_info: values.classType === 'ongoing'
      ? {
          feePerSession: tuitionFee,
          billingCycle: 'monthly',
        }
      : undefined,
    tuitionFee,
    tuition_fee: tuitionFee,
  }
}

export async function getClasses(params: {
  page: number
  limit: number
  search?: string
  status?: string
  teacherId?: string
}) {
  const { data } = await api.get<ListResponse<ClassDto>>('/class/all', {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.search || undefined,
      status: params.status || undefined,
      teacher_id: params.teacherId || undefined,
    },
  })

  return {
    data: (data.data ?? []).map(normalizeClass),
    meta: normalizeMeta(data.meta, params.page, params.limit),
  }
}

export async function getClassById(id: string) {
  const { data } = await api.get<ApiResponse<ClassDto>>(`/class/${id}`)
  if (!data.data) throw new Error(data.message || 'Không tìm thấy lớp học')
  return normalizeClass(data.data)
}

export async function createClass(values: ClassFormValues, branchId: string) {
  const { data } = await api.post<ApiResponse<ClassDto>>(
    '/class/create-class',
    toClassPayload(values, branchId),
  )
  if (!data.data) throw new Error(data.message || 'Không tạo được lớp học')
  return normalizeClass(data.data)
}

export async function updateClass(id: string, values: ClassFormValues, branchId: string) {
  const { data } = await api.patch<ApiResponse<ClassDto>>(`/class/${id}`, toClassPayload(values, branchId))
  if (!data.data) throw new Error(data.message || 'Không cập nhật được lớp học')
  return normalizeClass(data.data)
}

export async function closeClass(id: string) {
  await api.patch<ApiResponse>(`/class/${id}/close`)
}

export async function getClassStudents(classId: string, page = 1, limit = 50) {
  const { data } = await api.get<ListResponse<ClassStudentDto>>(`/class/${classId}/students`, {
    params: { page, limit, status: 'active' },
  })

  return {
    data: (data.data ?? []).map(normalizeClassStudent),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function addEnrollment(payload: {
  classId: string
  studentId: string
  branchId: string
  enrolledAt?: string
}) {
  await api.post<ApiResponse>('/enrollments/add', {
    classId: payload.classId,
    class_id: payload.classId,
    studentId: payload.studentId,
    student_id: payload.studentId,
    branchId: payload.branchId,
    branch_id: payload.branchId,
    enrolledAt: payload.enrolledAt || undefined,
    enrolled_at: payload.enrolledAt || undefined,
  })
}

export async function leaveClass(payload: {
  enrollmentId: string
  classId: string
  studentId: string
  branchId: string
  reason?: string
}) {
  await api.patch<ApiResponse>(`/enrollments/${payload.enrollmentId}/leave`, {
    enrollmentId: payload.enrollmentId,
    enrollment_id: payload.enrollmentId,
    classId: payload.classId,
    class_id: payload.classId,
    studentId: payload.studentId,
    student_id: payload.studentId,
    branchId: payload.branchId,
    branch_id: payload.branchId,
    reason: payload.reason?.trim() || undefined,
  })
}

export async function getClassSessions(classId: string, page = 1, limit = 50) {
  const { data } = await api.get<ListResponse<SessionDto>>(`/classes/${classId}/sessions`, {
    params: { page, limit },
  })

  return {
    data: (data.data ?? []).map(normalizeSession),
    meta: normalizeMeta(data.meta, page, limit),
  }
}

export async function createSession(classId: string, values: SessionFormValues, branchId: string) {
  await api.post<ApiResponse<SessionDto>>(`/classes/${classId}/sessions`, {
    branchId,
    branch_id: branchId,
    classId,
    class_id: classId,
    sessionDate: values.sessionDate,
    session_date: values.sessionDate,
    startTime: values.startTime,
    start_time: values.startTime,
    endTime: values.endTime,
    end_time: values.endTime,
    topic: values.topic.trim() || undefined,
  })
}

export async function getTeachers(search?: string) {
  const { data } = await api.get<ListResponse<UserDto>>('/teachers', {
    params: { page: 1, limit: 100, search: search || undefined, isActive: 'true' },
  })
  return (data.data ?? []).map(normalizeUser)
}

export async function getStudents(search?: string) {
  const { data } = await api.get<ListResponse<UserDto>>('/student/all', {
    params: { page: 1, limit: 100, search: search || undefined },
  })
  return (data.data ?? []).map(normalizeUser)
}
