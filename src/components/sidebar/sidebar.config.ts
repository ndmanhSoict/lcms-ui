import type { SvgIconComponent } from '@mui/icons-material'
import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined'
import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined'
import AssignmentOutlined from '@mui/icons-material/AssignmentOutlined'
import BarChartOutlined from '@mui/icons-material/BarChartOutlined'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import ChatOutlined from '@mui/icons-material/ChatOutlined'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import DashboardOutlined from '@mui/icons-material/DashboardOutlined'
import EventAvailableOutlined from '@mui/icons-material/EventAvailableOutlined'
import GradeOutlined from '@mui/icons-material/GradeOutlined'
import HowToRegOutlined from '@mui/icons-material/HowToRegOutlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined'
import PeopleOutlined from '@mui/icons-material/PeopleOutlined'
import PersonSearchOutlined from '@mui/icons-material/PersonSearchOutlined'
import QuizOutlined from '@mui/icons-material/QuizOutlined'
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import type { UserRole } from '@/types/auth'

export interface NavItem {
  id: string
  label: string
  icon: SvgIconComponent
  path: string
  children?: Omit<NavItem, 'children'>[]
}

export interface NavSection {
  heading?: string   // undefined = không có tiêu đề section
  items: NavItem[]
}

// ── Config theo từng role ────────────────────────────────────────
// Nguồn: LCMS-Tongquan.md — Section 7 (Cấu trúc ứng dụng theo Role)

export const SIDEBAR_CONFIG: Record<UserRole, NavSection[]> = {

  // ── System Owner ─────────────────────────────────────────────
  SYSTEM_OWNER: [
    {
      items: [
        { id: 'so-dashboard', label: 'Tổng quan', icon: DashboardOutlined, path: '/admin' },
      ],
    },
    {
      heading: 'Quản trị',
      items: [
        { id: 'so-branches', label: 'Cơ sở', icon: AccountBalanceOutlined, path: '/admin/branches' },
        { id: 'so-users',    label: 'Người dùng', icon: PeopleOutlined, path: '/admin/users' },
      ],
    },
    {
      heading: 'Thống kê',
      items: [
        { id: 'so-reports', label: 'Báo cáo hệ thống', icon: BarChartOutlined, path: '/admin/reports' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'so-notif', label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
      ],
    },
  ],

  // ── Branch Owner ──────────────────────────────────────────────
  BRANCH_OWNER: [
    {
      items: [
        { id: 'bo-dashboard', label: 'Tổng quan', icon: DashboardOutlined, path: '/branch' },
      ],
    },
    {
      heading: 'Quản lý',
      items: [
        { id: 'bo-students',   label: 'Học sinh',    icon: SchoolOutlined,       path: '/branch/students' },
        { id: 'bo-teachers',   label: 'Giáo viên',   icon: PersonSearchOutlined, path: '/branch/teachers' },
        { id: 'bo-parents',    label: 'Phụ huynh',   icon: ChildCareOutlined,    path: '/branch/parents' },
        { id: 'bo-classes',    label: 'Lớp học',     icon: MenuBookOutlined,     path: '/branch/classes' },
        { id: 'bo-sessions',   label: 'Tiết học',    icon: EventAvailableOutlined, path: '/branch/sessions' },
        { id: 'bo-attendance', label: 'Điểm danh',   icon: HowToRegOutlined,     path: '/branch/attendance' },
      ],
    },
    {
      heading: 'Tài chính',
      items: [
        { id: 'bo-finance', label: 'Học phí', icon: AccountBalanceWalletOutlined, path: '/branch/finance' },
      ],
    },
    {
      heading: 'Thống kê',
      items: [
        { id: 'bo-reports', label: 'Báo cáo', icon: BarChartOutlined, path: '/branch/reports' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'bo-notif',    label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
        { id: 'bo-messages', label: 'Tin nhắn',  icon: ChatOutlined,          path: '/messages' },
      ],
    },
  ],

  // ── Staff ─────────────────────────────────────────────────────
  STAFF: [
    {
      heading: 'Quản lý',
      items: [
        { id: 'staff-students',   label: 'Học sinh',  icon: SchoolOutlined,               path: '/branch/students' },
        { id: 'staff-teachers',   label: 'Giáo viên', icon: PersonSearchOutlined,         path: '/branch/teachers' },
        { id: 'staff-parents',    label: 'Phụ huynh', icon: ChildCareOutlined,            path: '/branch/parents' },
        { id: 'staff-classes',    label: 'Lớp học',   icon: MenuBookOutlined,             path: '/branch/classes' },
        { id: 'staff-sessions',   label: 'Tiết học',  icon: EventAvailableOutlined,       path: '/branch/sessions' },
        { id: 'staff-attendance', label: 'Điểm danh', icon: HowToRegOutlined,             path: '/branch/attendance' },
        { id: 'staff-finance',    label: 'Học phí',   icon: AccountBalanceWalletOutlined, path: '/branch/finance' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'staff-notif', label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
      ],
    },
  ],

  // ── Teacher ───────────────────────────────────────────────────
  TEACHER: [
    {
      items: [
        { id: 'teacher-dashboard', label: 'Tổng quan', icon: DashboardOutlined, path: '/teacher' },
      ],
    },
    {
      heading: 'Giảng dạy',
      items: [
        { id: 'teacher-classes',    label: 'Lớp của tôi', icon: MenuBookOutlined,  path: '/teacher/my-classes' },
        { id: 'teacher-sessions',   label: 'Tiết học',    icon: EventAvailableOutlined, path: '/teacher/sessions' },
        { id: 'teacher-attendance', label: 'Điểm danh',   icon: HowToRegOutlined,  path: '/teacher/attendance' },
      ],
    },
    {
      heading: 'Học tập',
      items: [
        { id: 'teacher-assignments', label: 'Bài tập',    icon: AssignmentOutlined, path: '/teacher/assignments' },
        { id: 'teacher-exams',       label: 'Đề kiểm tra', icon: QuizOutlined,      path: '/teacher/exams' },
        { id: 'teacher-gradebook',   label: 'Học bạ',     icon: GradeOutlined,      path: '/teacher/gradebook' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'teacher-notif',    label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
        { id: 'teacher-messages', label: 'Tin nhắn',  icon: ChatOutlined,          path: '/messages' },
      ],
    },
  ],

  // ── Student ───────────────────────────────────────────────────
  STUDENT: [
    {
      items: [
        { id: 'student-dashboard', label: 'Tổng quan', icon: DashboardOutlined, path: '/student' },
      ],
    },
    {
      heading: 'Học tập',
      items: [
        { id: 'student-schedule',    label: 'Lịch học',  icon: CalendarMonthOutlined, path: '/student/schedule' },
        { id: 'student-assignments', label: 'Bài tập',   icon: AssignmentOutlined,    path: '/student/assignments' },
        { id: 'student-exams',       label: 'Bài thi',   icon: QuizOutlined,          path: '/student/exams' },
        { id: 'student-grades',      label: 'Điểm số',   icon: GradeOutlined,         path: '/student/grades' },
      ],
    },
    {
      heading: 'Tài chính',
      items: [
        { id: 'student-finance', label: 'Học phí', icon: ReceiptLongOutlined, path: '/student/finance' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'student-notif', label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
      ],
    },
  ],

  // ── Parent ────────────────────────────────────────────────────
  PARENT: [
    {
      heading: 'Con của tôi',
      items: [
        { id: 'parent-children', label: 'Hồ sơ con', icon: ChildCareOutlined,     path: '/parent/children' },
        { id: 'parent-schedule', label: 'Lịch học',  icon: CalendarMonthOutlined, path: '/parent/schedule' },
        { id: 'parent-grades',   label: 'Điểm số',   icon: GradeOutlined,         path: '/parent/grades' },
        { id: 'parent-invoices', label: 'Học phí',   icon: ReceiptLongOutlined,   path: '/parent/invoices' },
      ],
    },
    {
      heading: 'Hệ thống',
      items: [
        { id: 'parent-notif',    label: 'Thông báo', icon: NotificationsOutlined, path: '/notifications' },
        { id: 'parent-messages', label: 'Tin nhắn',  icon: ChatOutlined,          path: '/messages' },
      ],
    },
  ],
}
