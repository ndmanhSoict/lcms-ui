import type { UserRole } from '@/types/auth'

// ── Role values ──────────────────────────────────────────────────

export const ROLE = {
  SYSTEM_OWNER: 'SYSTEM_OWNER',
  BRANCH_OWNER: 'BRANCH_OWNER',
  STAFF:        'STAFF',
  TEACHER:      'TEACHER',
  STUDENT:      'STUDENT',
  PARENT:       'PARENT',
} as const satisfies Record<UserRole, UserRole>

// ── Metadata ─────────────────────────────────────────────────────

export const ROLE_LABEL: Record<UserRole, string> = {
  SYSTEM_OWNER: 'Chủ hệ thống',
  BRANCH_OWNER: 'Chủ cơ sở',
  STAFF:        'Nhân viên',
  TEACHER:      'Giáo viên',
  STUDENT:      'Học sinh',
  PARENT:       'Phụ huynh',
}

export const ROLE_SHORT: Record<UserRole, string> = {
  SYSTEM_OWNER: 'SO',
  BRANCH_OWNER: 'BO',
  STAFF:        'NV',
  TEACHER:      'GV',
  STUDENT:      'HS',
  PARENT:       'PH',
}

// Màu khớp với palette.semantic.role* trong palette.ts
export const ROLE_COLOR: Record<UserRole, string> = {
  SYSTEM_OWNER: '#7C3AED',  // violet500
  BRANCH_OWNER: '#4F8EF7',  // blue500
  STAFF:        '#93C5FD',  // blue300
  TEACHER:      '#10B981',  // emerald500
  STUDENT:      '#F59E0B',  // amber500
  PARENT:       '#FB923C',  // orange400
}

// Thứ tự ưu tiên — số càng nhỏ quyền càng cao
export const ROLE_PRIORITY: Record<UserRole, number> = {
  SYSTEM_OWNER: 0,
  BRANCH_OWNER: 1,
  STAFF:        2,
  TEACHER:      3,
  STUDENT:      4,
  PARENT:       5,
}

// ── Role groups ──────────────────────────────────────────────────
// Dùng để kiểm tra quyền theo nhóm thay vì so sánh từng role

/** Các role có quyền quản trị cơ sở trở lên */
export const ADMIN_ROLES: UserRole[] = [ROLE.SYSTEM_OWNER, ROLE.BRANCH_OWNER]

/** Các role thuộc phía vận hành trung tâm */
export const MANAGEMENT_ROLES: UserRole[] = [
  ROLE.SYSTEM_OWNER,
  ROLE.BRANCH_OWNER,
  ROLE.STAFF,
]

/** Các role thuộc phía giảng dạy */
export const TEACHING_ROLES: UserRole[] = [ROLE.TEACHER]

/** Các role thuộc phía học viên */
export const LEARNER_ROLES: UserRole[] = [ROLE.STUDENT, ROLE.PARENT]

/** Toàn bộ role trong hệ thống — theo thứ tự ưu tiên */
export const ALL_ROLES: UserRole[] = [
  ROLE.SYSTEM_OWNER,
  ROLE.BRANCH_OWNER,
  ROLE.STAFF,
  ROLE.TEACHER,
  ROLE.STUDENT,
  ROLE.PARENT,
]

// ── Permission matrix ────────────────────────────────────────────
// Nguồn: LCMS-Tongquan.md — Section 2 (Ma trận phân quyền)

export type Permission =
  | 'manage_system'         // Quản lý toàn hệ thống
  | 'manage_branch'         // Tạo / cấu hình cơ sở
  | 'create_staff'          // Tạo tài khoản GV / NV
  | 'create_student'        // Tạo tài khoản HS / PH
  | 'manage_class'          // Tạo / sửa / đóng lớp học
  | 'enroll_student'        // Xếp lớp học sinh
  | 'manage_finance'        // Thu / xác nhận học phí
  | 'view_finance_report'   // Xem báo cáo tài chính
  | 'view_dashboard'        // Xem dashboard tổng hợp
  | 'take_attendance'       // Điểm danh
  | 'manage_assignment'     // Giao bài / chấm điểm
  | 'manage_exam'           // Tạo / chấm đề thi
  | 'submit_assignment'     // Nộp bài tập
  | 'take_exam'             // Làm bài thi
  | 'view_own_schedule'     // Xem lịch học của mình / con
  | 'view_own_grade'        // Xem điểm của mình / con
  | 'view_own_invoice'      // Xem học phí của mình / con

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  SYSTEM_OWNER: [
    'manage_system',
    'manage_branch',
    'create_staff',
    'create_student',
    'manage_class',
    'enroll_student',
    'manage_finance',
    'view_finance_report',
    'view_dashboard',
  ],
  BRANCH_OWNER: [
    'manage_branch',
    'create_staff',
    'create_student',
    'manage_class',
    'enroll_student',
    'manage_finance',
    'view_finance_report',
    'view_dashboard',
  ],
  STAFF: [
    'create_student',
    'manage_class',
    'enroll_student',
    'manage_finance',
  ],
  TEACHER: [
    'take_attendance',
    'manage_assignment',
    'manage_exam',
    'view_own_schedule',
  ],
  STUDENT: [
    'submit_assignment',
    'take_exam',
    'view_own_schedule',
    'view_own_grade',
    'view_own_invoice',
  ],
  PARENT: [
    'view_own_schedule',
    'view_own_grade',
    'view_own_invoice',
  ],
}

// ── Route prefix theo role ────────────────────────────────────────
// Khớp với cấu trúc route trong LCMS-Tongquan.md — Section 7

export const ROLE_HOME_ROUTE = {
  SYSTEM_OWNER: '/admin',
  BRANCH_OWNER: '/branch',
  STAFF:        '/branch',
  TEACHER:      '/teacher',
  STUDENT:      '/student',
  PARENT:       '/parent',
} as const satisfies Record<UserRole, string>

// ── Helper functions ─────────────────────────────────────────────

export const hasPermission = (role: UserRole, permission: Permission): boolean =>
  ROLE_PERMISSIONS[role].includes(permission)

export const hasAnyRole = (role: UserRole, roles: UserRole[]): boolean =>
  roles.includes(role)

export const isHigherOrEqual = (role: UserRole, target: UserRole): boolean =>
  ROLE_PRIORITY[role] <= ROLE_PRIORITY[target]
