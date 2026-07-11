import { FormEvent, JSX, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  FormControlLabel,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  IconButton,
} from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined'
import AutoAwesomeRounded from '@mui/icons-material/AutoAwesomeRounded'
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import CakeOutlined from '@mui/icons-material/CakeOutlined'
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded'
import ChildCareOutlined from '@mui/icons-material/ChildCareOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import GroupsRounded from '@mui/icons-material/GroupsRounded'
import HelpOutlineRounded from '@mui/icons-material/HelpOutlineRounded'
import KeyOutlined from '@mui/icons-material/KeyOutlined'
import ListRounded from '@mui/icons-material/ListRounded'
import LocalLibraryOutlined from '@mui/icons-material/LocalLibraryOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import PersonOffOutlined from '@mui/icons-material/PersonOffOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import ShieldOutlined from '@mui/icons-material/ShieldOutlined'
import PauseCircleOutlineRounded from '@mui/icons-material/PauseCircleOutlineRounded'
import VerifiedUserRounded from '@mui/icons-material/VerifiedUserRounded'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import { AppDialogActions, dialogContentSx } from '@/components/dialog'
import { ManagementHero, ManagementMetricCard } from '@/components/management'
import {
  createParent,
  createStaff,
  createStudent,
  createTeacher,
  getPeople,
  getStudentOptions,
  updateParent,
  updateAccountStatus,
  updateStaff,
  updateStudent,
} from './branch-people.api'
import { branchPeopleStyles as s } from './branch-people.styles'
import type {
  ParentFormValues,
  PeopleFormValues,
  PeopleKind,
  PersonItem,
  Relationship,
  StaffFormValues,
  StudentFormValues,
  TeacherFormValues,
} from './types'

type ViewMode = 'list' | 'card'
type ModalMode = 'create' | 'edit'

interface Props {
  kind: PeopleKind
}

interface PageCopy {
  eyebrow: string
  title: string
  subtitle: string
  createLabel: string
  emptyTitle: string
  emptyBody: string
  searchPlaceholder: string
  icon: JSX.Element
  colors: [string, string]
  badges: string[]
}

const numberFormatter = new Intl.NumberFormat('vi-VN')
const EMPTY_PEOPLE: PersonItem[] = []
const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

const PAGE_COPY: Record<PeopleKind, PageCopy> = {
  staffs: {
    eyebrow: 'Vận hành cơ sở',
    title: 'Quản lý nhân viên',
    subtitle:
      'Quản lý tài khoản nhân viên, theo dõi trạng thái truy cập và tạm ngừng ngay khi cần.',
    createLabel: 'Thêm nhân viên',
    emptyTitle: 'Chưa có nhân viên phù hợp',
    emptyBody: 'Thử đổi bộ lọc hoặc thêm tài khoản nhân viên mới.',
    searchPlaceholder: 'Tìm theo tên nhân viên...',
    icon: <GroupsRounded color="primary" />,
    colors: ['#4F46E5', '#7C3AED'],
    badges: ['Tài khoản vận hành', 'Phân quyền cơ sở', 'Kiểm soát truy cập'],
  },
  students: {
    eyebrow: 'Hành trình học tập',
    title: 'Quản lý học sinh',
    subtitle:
      'Theo dõi hồ sơ học sinh trong cơ sở, xem thông tin liên hệ và tạo học sinh mới cùng phụ huynh khi cần.',
    createLabel: 'Thêm học sinh',
    emptyTitle: 'Chưa có học sinh phù hợp',
    emptyBody: 'Thử đổi bộ lọc hoặc thêm học sinh mới.',
    searchPlaceholder: 'Tìm theo tên, mã, email...',
    icon: <SchoolOutlined color="primary" />,
    colors: ['#2563EB', '#4F46E5'],
    badges: ['Hồ sơ tập trung', 'Kết nối phụ huynh', 'Theo dõi trạng thái'],
  },
  teachers: {
    eyebrow: 'Đội ngũ giảng dạy',
    title: 'Quản lý giáo viên',
    subtitle:
      'Theo dõi danh sách giáo viên, môn phụ trách, trạng thái tài khoản và ngày tham gia giảng dạy.',
    createLabel: 'Thêm giáo viên',
    emptyTitle: 'Chưa có giáo viên phù hợp',
    emptyBody: 'Thử đổi từ khóa, bộ lọc hoặc thêm giáo viên mới.',
    searchPlaceholder: 'Tìm theo tên giáo viên...',
    icon: <LocalLibraryOutlined color="primary" />,
    colors: ['#059669', '#0F766E'],
    badges: ['Môn phụ trách', 'Ngày tham gia', 'Trạng thái tài khoản'],
  },
  parents: {
    eyebrow: 'Kết nối gia đình',
    title: 'Quản lý phụ huynh',
    subtitle:
      'Quản lý hồ sơ phụ huynh, mối quan hệ với học sinh và trạng thái liên hệ trong cơ sở.',
    createLabel: 'Thêm phụ huynh',
    emptyTitle: 'Chưa có phụ huynh phù hợp',
    emptyBody: 'Thử đổi bộ lọc hoặc thêm phụ huynh mới.',
    searchPlaceholder: 'Tìm theo tên phụ huynh...',
    icon: <FamilyRestroomOutlined color="primary" />,
    colors: ['#EA580C', '#D97706'],
    badges: ['Liên kết học sinh', 'Thông tin liên hệ', 'Quan hệ gia đình'],
  },
}

const EMPTY_STUDENT_FORM: StudentFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  dateOfBirth: '',
  gender: '',
  schoolName: '',
  grade: '',
  createParent: false,
  parentFullName: '',
  parentEmail: '',
  parentPhone: '',
  parentPassword: '',
  parentRelationship: 'guardian',
}

const EMPTY_TEACHER_FORM: TeacherFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  dateOfBirth: '',
  gender: '',
  subjects: '',
  joinDate: '',
}

const EMPTY_STAFF_FORM: StaffFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  dateOfBirth: '',
  gender: '',
}

const EMPTY_PARENT_FORM: ParentFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  dateOfBirth: '',
  gender: '',
  relationship: 'guardian',
  studentIds: [],
}

const relationshipLabels: Record<Exclude<Relationship, ''>, string> = {
  father: 'Bố',
  mother: 'Mẹ',
  guardian: 'Người giám hộ',
  other: 'Khác',
}

function getEmptyForm(kind: PeopleKind): PeopleFormValues {
  if (kind === 'staffs') return { ...EMPTY_STAFF_FORM }
  if (kind === 'teachers') return { ...EMPTY_TEACHER_FORM }
  if (kind === 'parents') return { ...EMPTY_PARENT_FORM, studentIds: [] }
  return { ...EMPTY_STUDENT_FORM }
}

function getEditForm(kind: PeopleKind, person: PersonItem): PeopleFormValues {
  if (kind === 'staffs') {
    return {
      ...EMPTY_STAFF_FORM,
      fullName: person.fullName,
      email: person.email,
      phone: person.phone,
      dateOfBirth: person.dateOfBirth?.slice(0, 10) ?? '',
      gender: person.gender ?? '',
    }
  }

  if (kind === 'parents') {
    return {
      ...EMPTY_PARENT_FORM,
      fullName: person.fullName,
      email: person.email,
      phone: person.phone,
      dateOfBirth: person.dateOfBirth?.slice(0, 10) ?? '',
      gender: person.gender ?? '',
      relationship: person.relationship ?? 'guardian',
      studentIds: person.studentIds,
    }
  }

  return {
    ...EMPTY_STUDENT_FORM,
    fullName: person.fullName,
    email: person.email,
    phone: person.phone,
    dateOfBirth: person.dateOfBirth?.slice(0, 10) ?? '',
    gender: person.gender ?? '',
    schoolName: person.schoolName ?? '',
    grade: person.grade ? String(person.grade) : '',
  }
}

function getErrorMessage(error: unknown) {
  if (error instanceof AxiosError) {
    const message = (error.response?.data as { message?: string } | undefined)?.message
    return message || 'Thao tác chưa thành công.'
  }
  if (error instanceof Error) return error.message
  return 'Thao tác chưa thành công.'
}

function normalizeSelectedIds(value: unknown) {
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean)
  if (typeof value === 'string')
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
  return []
}

function formatDate(value?: string) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

function renderStatus(person: PersonItem) {
  return (
    <Chip
      size="small"
      color={person.isActive ? 'success' : 'default'}
      label={person.isActive ? 'Đang hoạt động' : 'Tạm dừng'}
    />
  )
}

function renderInfoLine(icon: JSX.Element, text: string) {
  return (
    <Box sx={s.infoLine}>
      {icon}
      <Typography variant="body2" noWrap>
        {text || '-'}
      </Typography>
    </Box>
  )
}

function passwordStrength(password: string) {
  const checks = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  return checks.filter(Boolean).length
}

function passwordStrengthLabel(score: number) {
  if (score >= 5) return { text: 'Mạnh', color: 'success.main' }
  if (score >= 3) return { text: 'Khá', color: 'warning.main' }
  return { text: 'Cần bổ sung', color: 'error.main' }
}

function FieldSection({
  icon,
  title,
  helper,
  children,
}: {
  icon: JSX.Element
  title: string
  helper: string
  children: JSX.Element | JSX.Element[]
}) {
  return (
    <Box sx={s.formSection}>
      <Box sx={s.sectionHeading}>
        <Box sx={s.sectionIcon}>{icon}</Box>
        <Box minWidth={0}>
          <Typography variant="subtitle1" fontWeight={900}>
            {title}
          </Typography>
          <Typography variant="body2" sx={s.sectionHelper}>
            {helper}
          </Typography>
        </Box>
      </Box>
      <Box sx={s.sectionGrid}>{children}</Box>
    </Box>
  )
}

export function BranchPeoplePage({ kind }: Props) {
  const queryClient = useQueryClient()
  const branchId = useAuthStore((state) => state.user?.branchId)
  const copy = PAGE_COPY[kind]
  const personLabel =
    kind === 'staffs'
      ? 'nhân viên'
      : kind === 'students'
        ? 'học sinh'
        : kind === 'teachers'
          ? 'giáo viên'
          : 'phụ huynh'
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isActive, setIsActive] = useState('')
  const [subject, setSubject] = useState('')
  const [relationship, setRelationship] = useState('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [modalMode, setModalMode] = useState<ModalMode>('create')
  const [selectedPerson, setSelectedPerson] = useState<PersonItem | null>(null)
  const [formValues, setFormValues] = useState<PeopleFormValues>(() => getEmptyForm(kind))
  const [formError, setFormError] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [statusTarget, setStatusTarget] = useState<PersonItem | null>(null)
  const [showStudentPassword, setShowStudentPassword] = useState(false)
  const [showParentPassword, setShowParentPassword] = useState(false)

  const peopleQuery = useQuery({
    queryKey: ['branch-people', kind, { page, search, isActive, subject, relationship }],
    queryFn: () =>
      getPeople({
        kind,
        page,
        limit: 50,
        search: search.trim() || undefined,
        isActive: isActive || undefined,
        subject: kind === 'teachers' ? subject.trim() || undefined : undefined,
        relationship: kind === 'parents' ? relationship || undefined : undefined,
      }),
  })

  const activeSummaryQuery = useQuery({
    queryKey: ['branch-people', kind, 'summary', 'active', { search, subject, relationship }],
    queryFn: () =>
      getPeople({
        kind,
        page: 1,
        limit: 1,
        search: search.trim() || undefined,
        isActive: 'true',
        subject: kind === 'teachers' ? subject.trim() || undefined : undefined,
        relationship: kind === 'parents' ? relationship || undefined : undefined,
      }),
    enabled: isActive === '',
  })

  const inactiveSummaryQuery = useQuery({
    queryKey: ['branch-people', kind, 'summary', 'inactive', { search, subject, relationship }],
    queryFn: () =>
      getPeople({
        kind,
        page: 1,
        limit: 1,
        search: search.trim() || undefined,
        isActive: 'false',
        subject: kind === 'teachers' ? subject.trim() || undefined : undefined,
        relationship: kind === 'parents' ? relationship || undefined : undefined,
      }),
    enabled: isActive === '',
  })

  const studentOptionsQuery = useQuery({
    queryKey: ['branch-people', 'students', 'options'],
    queryFn: () => getStudentOptions(),
    enabled: kind === 'parents',
  })

  const people = peopleQuery.data?.data ?? EMPTY_PEOPLE
  const meta = peopleQuery.data?.meta
  const studentOptions = studentOptionsQuery.data ?? EMPTY_PEOPLE

  const summary = useMemo(() => {
    const total = meta?.totalItems ?? people.length
    if (isActive === 'true') return { total, active: total, inactive: 0 }
    if (isActive === 'false') return { total, active: 0, inactive: total }

    return {
      total,
      active:
        activeSummaryQuery.data?.meta.totalItems ??
        people.filter((item) => item.isActive).length,
      inactive:
        inactiveSummaryQuery.data?.meta.totalItems ??
        people.filter((item) => !item.isActive).length,
    }
  }, [
    activeSummaryQuery.data?.meta.totalItems,
    inactiveSummaryQuery.data?.meta.totalItems,
    isActive,
    meta?.totalItems,
    people,
  ])

  const createMutation = useMutation({
    mutationFn: (values: PeopleFormValues) => {
      if (kind === 'staffs') {
        if (!branchId) throw new Error('Không xác định được cơ sở của tài khoản hiện tại.')
        return createStaff(values as StaffFormValues, branchId)
      }
      if (kind === 'teachers') return createTeacher(values as TeacherFormValues)
      if (kind === 'parents') return createParent(values as ParentFormValues)
      if (!branchId) throw new Error('Không xác định được cơ sở của tài khoản hiện tại.')
      return createStudent(values as StudentFormValues, branchId)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branch-people'] })
      setIsCreateOpen(false)
      setSelectedPerson(null)
      setFormValues(getEmptyForm(kind))
      setShowStudentPassword(false)
      setShowParentPassword(false)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: (values: PeopleFormValues) => {
      if (!selectedPerson) throw new Error('Không xác định được hồ sơ cần cập nhật.')
      if (kind === 'staffs') return updateStaff(selectedPerson.id, values as StaffFormValues)
      if (kind === 'parents') return updateParent(selectedPerson.id, values as ParentFormValues)
      return updateStudent(selectedPerson.id, values as StudentFormValues)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branch-people'] })
      setIsCreateOpen(false)
      setSelectedPerson(null)
      setFormValues(getEmptyForm(kind))
      setShowStudentPassword(false)
      setShowParentPassword(false)
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const statusMutation = useMutation({
    mutationFn: (person: PersonItem) => updateAccountStatus(person.id, !person.isActive),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branch-people'] })
      setStatusTarget(null)
      setStatusError(null)
    },
    onError: (error) => {
      setStatusError(getErrorMessage(error))
      setStatusTarget(null)
    },
  })

  const openCreate = () => {
    setModalMode('create')
    setSelectedPerson(null)
    setFormValues(getEmptyForm(kind))
    setShowStudentPassword(false)
    setShowParentPassword(false)
    setFormError(null)
    setIsCreateOpen(true)
  }

  const openEdit = (person: PersonItem) => {
    if (kind === 'teachers') return
    setModalMode('edit')
    setSelectedPerson(person)
    setFormValues(getEditForm(kind, person))
    setShowStudentPassword(false)
    setShowParentPassword(false)
    setFormError(null)
    setIsCreateOpen(true)
  }

  const openStatusDialog = (person: PersonItem) => {
    setStatusError(null)
    setStatusTarget(person)
  }

  const updateField = <T extends PeopleFormValues, K extends keyof T>(field: K, value: T[K]) => {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError(null)

    if (kind === 'students') {
      const values = formValues as StudentFormValues
      if (!values.fullName.trim()) {
        setFormError('Vui lòng nhập họ tên học sinh.')
        return
      }
      if (modalMode === 'create' && !values.email.trim()) {
        setFormError('Vui lòng nhập email đăng nhập của học sinh.')
        return
      }
      if (modalMode === 'create' && !values.password) {
        setFormError('Vui lòng nhập mật khẩu học sinh.')
        return
      }
      if (modalMode === 'create' && values.password && !PASSWORD_PATTERN.test(values.password)) {
        setFormError(
          'Mật khẩu học sinh cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.'
        )
        return
      }
      if (
        modalMode === 'create' &&
        values.createParent &&
        (!values.parentFullName.trim() || !values.parentPhone.trim())
      ) {
        setFormError('Vui lòng nhập họ tên và số điện thoại phụ huynh.')
        return
      }
    }

    if (kind === 'staffs') {
      const values = formValues as StaffFormValues
      if (!values.fullName.trim() || !values.email.trim()) {
        setFormError('Vui lòng nhập họ tên và email nhân viên.')
        return
      }
      if (modalMode === 'create' && !values.password) {
        setFormError('Vui lòng nhập mật khẩu nhân viên.')
        return
      }
      if (modalMode === 'create' && !PASSWORD_PATTERN.test(values.password)) {
        setFormError(
          'Mật khẩu nhân viên cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.'
        )
        return
      }
    }

    if (kind === 'teachers') {
      const values = formValues as TeacherFormValues
      if (!values.fullName.trim() || !values.email.trim() || !values.password) {
        setFormError('Vui lòng nhập họ tên, email và mật khẩu giáo viên.')
        return
      }
    }

    if (kind === 'parents') {
      const values = formValues as ParentFormValues
      if (!values.fullName.trim() || !values.phone.trim()) {
        setFormError('Vui lòng nhập họ tên và số điện thoại phụ huynh.')
        return
      }
    }

    if (modalMode === 'edit') {
      updateMutation.mutate(formValues)
      return
    }

    createMutation.mutate(formValues)
  }

  const renderPersonDetail = (person: PersonItem) => {
    if (kind === 'staffs') {
      return 'Tài khoản vận hành cơ sở'
    }
    if (kind === 'teachers') {
      return person.subjects.length > 0 ? person.subjects.join(', ') : 'Chưa có môn phụ trách'
    }
    if (kind === 'parents') {
      return `${person.relationship ? relationshipLabels[person.relationship] : 'Chưa rõ quan hệ'} · ${numberFormatter.format(person.studentCount)} học sinh`
    }
    if (person.grade || person.schoolName) {
      return [person.grade ? `Lớp ${person.grade}` : '', person.schoolName]
        .filter(Boolean)
        .join(' · ')
    }
    return person.dateOfBirth ? `Sinh ngày ${formatDate(person.dateOfBirth)}` : 'Chưa có ngày sinh'
  }

  const renderCreateFields = () => {
    if (kind === 'staffs') {
      const values = formValues as StaffFormValues
      const isEdit = modalMode === 'edit'
      return (
        <>
          <TextField
            label="Họ tên"
            value={values.fullName}
            onChange={(e) => updateField<StaffFormValues, 'fullName'>('fullName', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Email đăng nhập"
            type="email"
            value={values.email}
            onChange={(e) => updateField<StaffFormValues, 'email'>('email', e.target.value)}
            required
            disabled={isEdit}
            fullWidth
          />
          {!isEdit && (
            <TextField
              label="Mật khẩu"
              type="password"
              value={values.password}
              onChange={(e) => updateField<StaffFormValues, 'password'>('password', e.target.value)}
              helperText="Ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."
              required
              fullWidth
            />
          )}
          <TextField
            label="Số điện thoại"
            value={values.phone}
            onChange={(e) => updateField<StaffFormValues, 'phone'>('phone', e.target.value)}
            fullWidth
          />
          <TextField
            label="Ngày sinh"
            type="date"
            value={values.dateOfBirth}
            onChange={(e) =>
              updateField<StaffFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)
            }
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            select
            label="Giới tính"
            value={values.gender}
            onChange={(e) =>
              updateField<StaffFormValues, 'gender'>(
                'gender',
                e.target.value as StaffFormValues['gender']
              )
            }
            fullWidth
          >
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
        </>
      )
    }

    if (kind === 'teachers') {
      const values = formValues as TeacherFormValues
      return (
        <>
          <TextField
            label="Họ tên"
            value={values.fullName}
            onChange={(e) => updateField<TeacherFormValues, 'fullName'>('fullName', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Email"
            type="email"
            value={values.email}
            onChange={(e) => updateField<TeacherFormValues, 'email'>('email', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Mật khẩu"
            type="password"
            value={values.password}
            onChange={(e) => updateField<TeacherFormValues, 'password'>('password', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Số điện thoại"
            value={values.phone}
            onChange={(e) => updateField<TeacherFormValues, 'phone'>('phone', e.target.value)}
            fullWidth
          />
          <TextField
            label="Ngày sinh"
            type="date"
            value={values.dateOfBirth}
            onChange={(e) =>
              updateField<TeacherFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)
            }
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <TextField
            select
            label="Giới tính"
            value={values.gender}
            onChange={(e) =>
              updateField<TeacherFormValues, 'gender'>(
                'gender',
                e.target.value as TeacherFormValues['gender']
              )
            }
            fullWidth
          >
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField
            label="Môn phụ trách"
            placeholder="Toán, Tiếng Anh..."
            value={values.subjects}
            onChange={(e) => updateField<TeacherFormValues, 'subjects'>('subjects', e.target.value)}
            sx={s.fullRow}
            fullWidth
          />
          <TextField
            label="Ngày vào làm"
            type="date"
            value={values.joinDate}
            onChange={(e) => updateField<TeacherFormValues, 'joinDate'>('joinDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
        </>
      )
    }

    if (kind === 'parents') {
      const values = formValues as ParentFormValues
      const isEdit = modalMode === 'edit'
      return (
        <>
          <TextField
            label="Họ tên"
            value={values.fullName}
            onChange={(e) => updateField<ParentFormValues, 'fullName'>('fullName', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Số điện thoại"
            value={values.phone}
            onChange={(e) => updateField<ParentFormValues, 'phone'>('phone', e.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Email"
            type="email"
            value={values.email}
            onChange={(e) => updateField<ParentFormValues, 'email'>('email', e.target.value)}
            fullWidth
          />
          {!isEdit && (
            <TextField
              label="Mật khẩu"
              type="password"
              value={values.password}
              onChange={(e) =>
                updateField<ParentFormValues, 'password'>('password', e.target.value)
              }
              placeholder="Bỏ trống để dùng mặc định"
              fullWidth
            />
          )}
          <TextField
            select
            label="Quan hệ"
            value={values.relationship}
            onChange={(e) =>
              updateField<ParentFormValues, 'relationship'>(
                'relationship',
                e.target.value as ParentFormValues['relationship']
              )
            }
            fullWidth
          >
            <MenuItem value="father">Bố</MenuItem>
            <MenuItem value="mother">Mẹ</MenuItem>
            <MenuItem value="guardian">Người giám hộ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField
            select
            label="Giới tính"
            value={values.gender}
            onChange={(e) =>
              updateField<ParentFormValues, 'gender'>(
                'gender',
                e.target.value as ParentFormValues['gender']
              )
            }
            fullWidth
          >
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField
            label="Ngày sinh"
            type="date"
            value={values.dateOfBirth}
            onChange={(e) =>
              updateField<ParentFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)
            }
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <FormControl sx={s.fullRow} fullWidth>
            <InputLabel>Liên kết học sinh</InputLabel>
            <Select
              multiple
              value={values.studentIds}
              onChange={(e) =>
                updateField<ParentFormValues, 'studentIds'>(
                  'studentIds',
                  normalizeSelectedIds(e.target.value)
                )
              }
              input={<OutlinedInput label="Liên kết học sinh" />}
              renderValue={(selected) =>
                selected
                  .map((id) => studentOptions.find((student) => student.id === id)?.fullName ?? id)
                  .join(', ')
              }
            >
              {studentOptionsQuery.isLoading && (
                <MenuItem value="" disabled>
                  Đang tải...
                </MenuItem>
              )}
              {studentOptions.map((student) => (
                <MenuItem key={student.id} value={student.id}>
                  <Checkbox checked={values.studentIds.includes(student.id)} />
                  {student.fullName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </>
      )
    }

    const values = formValues as StudentFormValues
    const isEdit = modalMode === 'edit'
    const strength = passwordStrength(values.password)
    const strengthLabel = passwordStrengthLabel(strength)
    return (
      <>
        <FieldSection
          icon={<ChildCareOutlined fontSize="small" />}
          title="Hồ sơ học sinh"
          helper="Thông tin cơ bản để nhận diện học sinh trong cơ sở."
        >
          <TextField
            label="Họ tên học sinh"
            value={values.fullName}
            onChange={(e) => updateField<StudentFormValues, 'fullName'>('fullName', e.target.value)}
            required
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <AccountCircleOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Ngày sinh"
            type="date"
            value={values.dateOfBirth}
            onChange={(e) =>
              updateField<StudentFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)
            }
            InputLabelProps={{ shrink: true }}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <CakeOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            label="Giới tính"
            value={values.gender}
            onChange={(e) =>
              updateField<StudentFormValues, 'gender'>(
                'gender',
                e.target.value as StudentFormValues['gender']
              )
            }
            fullWidth
          >
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField
            label="Trường đang học"
            value={values.schoolName}
            onChange={(e) =>
              updateField<StudentFormValues, 'schoolName'>('schoolName', e.target.value)
            }
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SchoolOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Lớp"
            type="number"
            value={values.grade}
            onChange={(e) => updateField<StudentFormValues, 'grade'>('grade', e.target.value)}
            inputProps={{ min: 1, max: 12 }}
            helperText="Từ lớp 1 đến lớp 12."
            fullWidth
          />
          <TextField
            label="Số điện thoại học sinh"
            value={values.phone}
            onChange={(e) => updateField<StudentFormValues, 'phone'>('phone', e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PhoneOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
        </FieldSection>

        <FieldSection
          icon={<ShieldOutlined fontSize="small" />}
          title="Tài khoản học sinh"
          helper="Chủ cơ sở hoặc nhân viên nhập mật khẩu ban đầu cho học sinh."
        >
          <TextField
            label="Email đăng nhập"
            type="email"
            value={values.email}
            onChange={(e) => updateField<StudentFormValues, 'email'>('email', e.target.value)}
            helperText="Dùng để học sinh đăng nhập hệ thống."
            required={!isEdit}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <EmailOutlined fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          {!isEdit ? (
            <Box>
              <TextField
                label="Mật khẩu học sinh"
                type={showStudentPassword ? 'text' : 'password'}
                value={values.password}
                onChange={(e) =>
                  updateField<StudentFormValues, 'password'>('password', e.target.value)
                }
                required
                fullWidth
                helperText="Ít nhất 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <KeyOutlined fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <Tooltip title={showStudentPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                        <IconButton
                          edge="end"
                          aria-label={showStudentPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          onClick={() => setShowStudentPassword((current) => !current)}
                        >
                          {showStudentPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                        </IconButton>
                      </Tooltip>
                    </InputAdornment>
                  ),
                }}
              />
              <Box sx={s.passwordMeterWrap}>
                <Box sx={s.passwordMeter}>
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Box
                      key={index}
                      sx={{
                        ...s.passwordMeterSegment,
                        bgcolor: index < strength ? strengthLabel.color : 'divider',
                      }}
                    />
                  ))}
                </Box>
                <Typography variant="caption" fontWeight={800} color={strengthLabel.color}>
                  {strengthLabel.text}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box sx={s.accountNotice}>
              <CheckCircleRounded fontSize="small" />
              <Typography variant="body2">
                Mật khẩu học sinh được đổi qua chức năng đặt lại mật khẩu.
              </Typography>
            </Box>
          )}
        </FieldSection>

        {!isEdit && (
          <Box sx={s.parentToggle}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={values.createParent}
                  onChange={(event) =>
                    updateField<StudentFormValues, 'createParent'>(
                      'createParent',
                      event.target.checked
                    )
                  }
                />
              }
              label={
                <Box>
                  <Typography fontWeight={800}>Tạo kèm tài khoản phụ huynh</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Mặc định không tạo. Bật lựa chọn này để nhập và liên kết phụ huynh ngay.
                  </Typography>
                </Box>
              }
              sx={{ m: 0, alignItems: 'flex-start' }}
            />
          </Box>
        )}

        {!isEdit && values.createParent && (
          <FieldSection
            icon={<FamilyRestroomOutlined fontSize="small" />}
            title="Phụ huynh liên kết"
            helper="Tài khoản phụ huynh được tạo cùng hồ sơ học sinh."
          >
            <TextField
              label="Họ tên phụ huynh"
              value={values.parentFullName}
              onChange={(e) =>
                updateField<StudentFormValues, 'parentFullName'>('parentFullName', e.target.value)
              }
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <FamilyRestroomOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Số điện thoại phụ huynh"
              value={values.parentPhone}
              onChange={(e) =>
                updateField<StudentFormValues, 'parentPhone'>('parentPhone', e.target.value)
              }
              required
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Email phụ huynh"
              type="email"
              value={values.parentEmail}
              onChange={(e) =>
                updateField<StudentFormValues, 'parentEmail'>('parentEmail', e.target.value)
              }
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlined fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Mật khẩu phụ huynh"
              type={showParentPassword ? 'text' : 'password'}
              placeholder="Bỏ trống để dùng mặc định"
              value={values.parentPassword}
              onChange={(e) =>
                updateField<StudentFormValues, 'parentPassword'>('parentPassword', e.target.value)
              }
              helperText="Có thể đặt ngay hoặc để hệ thống dùng mật khẩu mặc định."
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <KeyOutlined fontSize="small" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Tooltip title={showParentPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>
                      <IconButton
                        edge="end"
                        aria-label={showParentPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                        onClick={() => setShowParentPassword((current) => !current)}
                      >
                        {showParentPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                      </IconButton>
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="Quan hệ"
              value={values.parentRelationship}
              onChange={(e) =>
                updateField<StudentFormValues, 'parentRelationship'>(
                  'parentRelationship',
                  e.target.value as StudentFormValues['parentRelationship']
                )
              }
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end" sx={{ mr: 2 }}>
                    <Tooltip title="Quan hệ dùng để hiển thị trong hồ sơ học sinh.">
                      <HelpOutlineRounded fontSize="small" color="disabled" />
                    </Tooltip>
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="father">Bố</MenuItem>
              <MenuItem value="mother">Mẹ</MenuItem>
              <MenuItem value="guardian">Người giám hộ</MenuItem>
              <MenuItem value="other">Khác</MenuItem>
            </TextField>
          </FieldSection>
        )}
      </>
    )
  }

  return (
    <Stack sx={s.page}>
      <ManagementHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        helper={copy.subtitle}
        icon={copy.icon}
        colors={copy.colors}
        badges={copy.badges}
        action={
          <Tooltip title={`Tạo tài khoản ${personLabel} mới`}>
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              sx={s.heroAction}
              onClick={openCreate}
            >
              {copy.createLabel}
            </Button>
          </Tooltip>
        }
      />

      <Box sx={s.summaryGrid}>
        <ManagementMetricCard
          label="Tổng hồ sơ"
          value={numberFormatter.format(summary.total)}
          helper="Tổng số hồ sơ khớp với bộ lọc hiện tại."
          icon={<GroupsRounded />}
          color={copy.colors[0]}
        />
        <ManagementMetricCard
          label="Đang hoạt động"
          value={numberFormatter.format(summary.active)}
          helper="Tài khoản có thể đăng nhập và sử dụng hệ thống."
          icon={<VerifiedUserRounded />}
          color="#10B981"
        />
        <ManagementMetricCard
          label="Tạm dừng"
          value={numberFormatter.format(summary.inactive)}
          helper="Tài khoản đang tạm khóa hoặc ngừng sử dụng."
          icon={<PauseCircleOutlineRounded />}
          color="#F59E0B"
        />
      </Box>

      <Box sx={s.toolbar}>
        <Box sx={s.toolbarHeading}>
          <Typography variant="subtitle1" fontWeight={900}>
            Danh sách hồ sơ
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Tìm kiếm, lọc và chuyển kiểu hiển thị phù hợp với công việc.
          </Typography>
        </Box>
        <Box sx={s.toolbarLeft}>
          <TextField
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder={copy.searchPlaceholder}
            size="small"
            sx={s.searchField}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={isActive}
              label="Trạng thái"
              onChange={(event) => {
                setIsActive(event.target.value)
                setPage(1)
              }}
            >
              <MenuItem value="">Tất cả</MenuItem>
              <MenuItem value="true">Đang hoạt động</MenuItem>
              <MenuItem value="false">Tạm dừng</MenuItem>
            </Select>
          </FormControl>
          {kind === 'teachers' && (
            <TextField
              value={subject}
              onChange={(event) => {
                setSubject(event.target.value)
                setPage(1)
              }}
              placeholder="Lọc theo môn"
              size="small"
              sx={{ width: { xs: '100%', md: 180 } }}
            />
          )}
          {kind === 'parents' && (
            <FormControl size="small" sx={{ minWidth: 170 }}>
              <InputLabel>Quan hệ</InputLabel>
              <Select
                value={relationship}
                label="Quan hệ"
                onChange={(event) => {
                  setRelationship(event.target.value)
                  setPage(1)
                }}
              >
                <MenuItem value="">Tất cả</MenuItem>
                <MenuItem value="father">Bố</MenuItem>
                <MenuItem value="mother">Mẹ</MenuItem>
                <MenuItem value="guardian">Người giám hộ</MenuItem>
                <MenuItem value="other">Khác</MenuItem>
              </Select>
            </FormControl>
          )}
        </Box>

        <ToggleButtonGroup
          exclusive
          size="small"
          value={viewMode}
          onChange={(_, value: ViewMode | null) => value && setViewMode(value)}
        >
          <ToggleButton value="list" aria-label="Xem dạng danh sách">
            <Tooltip title="Danh sách">
              <ListRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Xem dạng thẻ">
            <Tooltip title="Thẻ">
              <GridViewRounded fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {peopleQuery.isError && <Alert severity="error">{getErrorMessage(peopleQuery.error)}</Alert>}
      {statusError && <Alert severity="error">{statusError}</Alert>}

      {peopleQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : people.length === 0 ? (
        <Box sx={s.emptyState}>
          {copy.icon}
          <Typography variant="subtitle1" fontWeight={800} mt={1}>
            {copy.emptyTitle}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {copy.emptyBody}
          </Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {people.map((person) => (
            <Paper key={person.id} elevation={0} sx={s.personCard}>
              <Stack spacing={2}>
                <Stack
                  direction="row"
                  alignItems="flex-start"
                  justifyContent="space-between"
                  gap={2}
                >
                  <Stack direction="row" spacing={1.5} minWidth={0}>
                    <Avatar
                      sx={{
                        width: 46,
                        height: 46,
                        fontWeight: 900,
                        bgcolor: copy.colors[0],
                        boxShadow: `0 8px 20px ${copy.colors[0]}30`,
                      }}
                    >
                      {person.fullName.trim().charAt(0).toUpperCase()}
                    </Avatar>
                    <Box minWidth={0}>
                      <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                        <Box component="span" sx={s.codeBadge}>
                          {person.userCode || 'N/A'}
                        </Box>
                        {renderStatus(person)}
                      </Stack>
                      <Typography variant="h6" fontWeight={900} noWrap>
                        {person.fullName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {renderPersonDetail(person)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={0.5}>
                    {kind !== 'teachers' && (
                      <Tooltip title="Sửa hồ sơ">
                        <IconButton size="small" color="primary" onClick={() => openEdit(person)}>
                          <EditOutlined fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title={person.isActive ? 'Tạm ngừng tài khoản' : 'Kích hoạt lại'}>
                      <IconButton
                        size="small"
                        color={person.isActive ? 'warning' : 'success'}
                        onClick={() => openStatusDialog(person)}
                        aria-label={
                          person.isActive ? 'Tạm ngừng tài khoản' : 'Kích hoạt lại tài khoản'
                        }
                      >
                        {person.isActive ? (
                          <PersonOffOutlined fontSize="small" />
                        ) : (
                          <CheckCircleRounded fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
                <Box sx={s.infoGrid}>
                  {renderInfoLine(<PhoneOutlined />, person.phone)}
                  {renderInfoLine(<EmailOutlined />, person.email)}
                  {renderInfoLine(<BadgeOutlined />, person.id)}
                  {renderInfoLine(<SchoolOutlined />, formatDate(person.createdAt))}
                </Box>
              </Stack>
            </Paper>
          ))}
        </Box>
      ) : (
        <Paper elevation={0} sx={s.tablePaper}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Hồ sơ</TableCell>
                  <TableCell>Liên hệ</TableCell>
                  <TableCell>Thông tin tổng quan</TableCell>
                  <TableCell>Ngày tạo</TableCell>
                  <TableCell>Trạng thái</TableCell>
                  <TableCell align="right">Thao tác</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {people.map((person) => (
                  <TableRow key={person.id} hover sx={s.tableRow}>
                    <TableCell>
                      <Stack spacing={0.75}>
                        <Typography fontWeight={800}>{person.fullName}</Typography>
                        <Box component="span" sx={s.codeBadge}>
                          {person.userCode || 'N/A'}
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Typography variant="body2">{person.phone || '-'}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {person.email || '-'}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{renderPersonDetail(person)}</TableCell>
                    <TableCell>{formatDate(person.createdAt)}</TableCell>
                    <TableCell>{renderStatus(person)}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        {kind !== 'teachers' && (
                          <Tooltip title="Sửa hồ sơ">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => openEdit(person)}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        <Tooltip title={person.isActive ? 'Tạm ngừng tài khoản' : 'Kích hoạt lại'}>
                          <IconButton
                            size="small"
                            color={person.isActive ? 'warning' : 'success'}
                            onClick={() => openStatusDialog(person)}
                            aria-label={
                              person.isActive ? 'Tạm ngừng tài khoản' : 'Kích hoạt lại tài khoản'
                            }
                          >
                            {person.isActive ? (
                              <PersonOffOutlined fontSize="small" />
                            ) : (
                              <CheckCircleRounded fontSize="small" />
                            )}
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {meta && meta.totalPages > 1 && (
        <Box sx={s.pagination}>
          <Typography variant="body2" color="text.secondary">
            {numberFormatter.format(meta.totalItems)} hồ sơ
          </Typography>
          <Pagination
            page={meta.currentPage}
            count={meta.totalPages}
            color="primary"
            onChange={(_, value) => setPage(value)}
          />
        </Box>
      )}

      <Dialog
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        fullWidth
        maxWidth={
          kind === 'students' &&
          modalMode === 'create' &&
          !(formValues as StudentFormValues).createParent
            ? 'sm'
            : 'md'
        }
        PaperProps={{ sx: s.dialogPaper }}
      >
        <DialogTitle sx={s.dialogTitle}>
          <Box sx={s.dialogTitleIcon}>
            {kind === 'staffs' ? (
              <GroupsRounded />
            ) : kind === 'students' ? (
              <SchoolOutlined />
            ) : kind === 'parents' ? (
              <FamilyRestroomOutlined />
            ) : (
              <LocalLibraryOutlined />
            )}
          </Box>
          <Box minWidth={0} flex={1}>
            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
              <Typography variant="h6" fontWeight={900}>
                {modalMode === 'edit'
                  ? `Cập nhật ${selectedPerson?.fullName ?? 'hồ sơ'}`
                  : copy.createLabel}
              </Typography>
              {modalMode === 'create' && kind === 'students' && (
                <Chip
                  size="small"
                  icon={<AutoAwesomeRounded />}
                  label="Tạo tài khoản"
                  sx={s.dialogChip}
                />
              )}
            </Stack>
            <Typography variant="body2" sx={s.dialogSubtitle}>
              {kind === 'students'
                ? modalMode === 'create' && (formValues as StudentFormValues).createParent
                  ? 'Nhập hồ sơ, tài khoản học sinh và phụ huynh trong một lần.'
                  : 'Nhập hồ sơ và tài khoản học sinh.'
                : modalMode === 'edit'
                  ? 'Cập nhật thông tin hồ sơ đang chọn.'
                  : 'Điền thông tin tài khoản mới cho cơ sở.'}
            </Typography>
          </Box>
          <Tooltip title="Đóng">
            <IconButton aria-label="Đóng" onClick={() => setIsCreateOpen(false)} size="small">
              <CloseRounded fontSize="small" />
            </IconButton>
          </Tooltip>
        </DialogTitle>
        <Divider />
        <DialogContent dividers sx={dialogContentSx}>
          {formError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {formError}
            </Alert>
          )}
          <Box component="form" id="people-create-form" onSubmit={handleSubmit} sx={s.formGrid}>
            {renderCreateFields()}
          </Box>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setIsCreateOpen(false)}>Hủy</Button>
          <Tooltip title={modalMode === 'edit' ? 'Lưu thông tin hồ sơ' : 'Tạo hồ sơ mới'}>
            <span>
              <Button
                type="submit"
                form="people-create-form"
                variant="contained"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? 'Đang lưu...'
                  : modalMode === 'edit'
                    ? 'Lưu thay đổi'
                    : 'Tạo mới'}
              </Button>
            </span>
          </Tooltip>
        </AppDialogActions>
      </Dialog>

      <Dialog
        open={Boolean(statusTarget)}
        onClose={() => !statusMutation.isPending && setStatusTarget(null)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: s.dialogPaper }}
      >
        <DialogTitle sx={s.dialogTitle}>
          <Box sx={s.dialogTitleIcon}>
            {statusTarget?.isActive ? <PersonOffOutlined /> : <CheckCircleRounded />}
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={900}>
              {statusTarget?.isActive ? 'Tạm ngừng tài khoản' : 'Kích hoạt lại tài khoản'}
            </Typography>
            <Typography variant="body2" sx={s.dialogSubtitle}>
              {statusTarget?.fullName}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={dialogContentSx}>
          <Alert severity={statusTarget?.isActive ? 'warning' : 'info'}>
            {statusTarget?.isActive
              ? 'Tài khoản sẽ bị đăng xuất và không thể đăng nhập cho đến khi được kích hoạt lại.'
              : 'Tài khoản sẽ có thể đăng nhập và sử dụng hệ thống trở lại.'}
          </Alert>
        </DialogContent>
        <AppDialogActions>
          <Button onClick={() => setStatusTarget(null)} disabled={statusMutation.isPending}>
            Hủy
          </Button>
          <Button
            variant="contained"
            color={statusTarget?.isActive ? 'warning' : 'success'}
            onClick={() => statusTarget && statusMutation.mutate(statusTarget)}
            disabled={!statusTarget || statusMutation.isPending}
          >
            {statusMutation.isPending
              ? 'Đang xử lý...'
              : statusTarget?.isActive
                ? 'Tạm ngừng'
                : 'Kích hoạt'}
          </Button>
        </AppDialogActions>
      </Dialog>
    </Stack>
  )
}
