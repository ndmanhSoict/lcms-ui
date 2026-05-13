import { FormEvent, JSX, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
import BadgeOutlined from '@mui/icons-material/BadgeOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import EmailOutlined from '@mui/icons-material/EmailOutlined'
import FamilyRestroomOutlined from '@mui/icons-material/FamilyRestroomOutlined'
import GridViewRounded from '@mui/icons-material/GridViewRounded'
import ListRounded from '@mui/icons-material/ListRounded'
import LocalLibraryOutlined from '@mui/icons-material/LocalLibraryOutlined'
import PhoneOutlined from '@mui/icons-material/PhoneOutlined'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import {
  createParent,
  createStudent,
  createTeacher,
  getPeople,
  getStudentOptions,
  updateParent,
  updateStudent,
} from './branch-people.api'
import { branchPeopleStyles as s } from './branch-people.styles'
import type {
  ParentFormValues,
  PeopleFormValues,
  PeopleKind,
  PersonItem,
  Relationship,
  StudentFormValues,
  TeacherFormValues,
} from './types'

type ViewMode = 'list' | 'card'
type ModalMode = 'create' | 'edit'

interface Props {
  kind: PeopleKind
}

interface PageCopy {
  title: string
  subtitle: string
  createLabel: string
  emptyTitle: string
  emptyBody: string
  searchPlaceholder: string
  icon: JSX.Element
}

const numberFormatter = new Intl.NumberFormat('vi-VN')
const EMPTY_PEOPLE: PersonItem[] = []

const PAGE_COPY: Record<PeopleKind, PageCopy> = {
  students: {
    title: 'Quản lý học sinh',
    subtitle: 'Theo dõi hồ sơ học sinh trong cơ sở, xem thông tin liên hệ và tạo học sinh mới cùng phụ huynh khi cần.',
    createLabel: 'Thêm học sinh',
    emptyTitle: 'Chưa có học sinh phù hợp',
    emptyBody: 'Thử đổi bộ lọc hoặc thêm học sinh mới.',
    searchPlaceholder: 'Tìm theo tên, mã, email...',
    icon: <SchoolOutlined color="primary" />,
  },
  teachers: {
    title: 'Quản lý giáo viên',
    subtitle: 'Theo dõi danh sách giáo viên, môn phụ trách, trạng thái tài khoản và ngày tham gia giảng dạy.',
    createLabel: 'Thêm giáo viên',
    emptyTitle: 'Chưa có giáo viên phù hợp',
    emptyBody: 'Thử đổi từ khóa, bộ lọc hoặc thêm giáo viên mới.',
    searchPlaceholder: 'Tìm theo tên giáo viên...',
    icon: <LocalLibraryOutlined color="primary" />,
  },
  parents: {
    title: 'Quản lý phụ huynh',
    subtitle: 'Quản lý hồ sơ phụ huynh, mối quan hệ với học sinh và trạng thái liên hệ trong cơ sở.',
    createLabel: 'Thêm phụ huynh',
    emptyTitle: 'Chưa có phụ huynh phù hợp',
    emptyBody: 'Thử đổi bộ lọc hoặc thêm phụ huynh mới.',
    searchPlaceholder: 'Tìm theo tên phụ huynh...',
    icon: <FamilyRestroomOutlined color="primary" />,
  },
}

const EMPTY_STUDENT_FORM: StudentFormValues = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  dateOfBirth: '',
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
  if (kind === 'teachers') return { ...EMPTY_TEACHER_FORM }
  if (kind === 'parents') return { ...EMPTY_PARENT_FORM, studentIds: [] }
  return { ...EMPTY_STUDENT_FORM }
}

function getEditForm(kind: PeopleKind, person: PersonItem): PeopleFormValues {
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
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean)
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

export function BranchPeoplePage({ kind }: Props) {
  const queryClient = useQueryClient()
  const branchId = useAuthStore((state) => state.user?.branchId)
  const copy = PAGE_COPY[kind]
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

  const peopleQuery = useQuery({
    queryKey: ['branch-people', kind, { page, search, isActive, subject, relationship }],
    queryFn: () =>
      getPeople({
        kind,
        page,
        limit: 10,
        search: search.trim() || undefined,
        isActive: isActive || undefined,
        subject: kind === 'teachers' ? subject.trim() || undefined : undefined,
        relationship: kind === 'parents' ? relationship || undefined : undefined,
      }),
  })

  const studentOptionsQuery = useQuery({
    queryKey: ['branch-people', 'students', 'options'],
    queryFn: () => getStudentOptions(),
    enabled: kind === 'parents',
  })

  const people = peopleQuery.data?.data ?? EMPTY_PEOPLE
  const meta = peopleQuery.data?.meta
  const studentOptions = studentOptionsQuery.data ?? EMPTY_PEOPLE

  const summary = useMemo(
    () => ({
      total: meta?.totalItems ?? people.length,
      active: people.filter((item) => item.isActive).length,
      inactive: people.filter((item) => !item.isActive).length,
    }),
    [people, meta?.totalItems],
  )

  const createMutation = useMutation({
    mutationFn: (values: PeopleFormValues) => {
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
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const updateMutation = useMutation({
    mutationFn: (values: PeopleFormValues) => {
      if (!selectedPerson) throw new Error('Không xác định được hồ sơ cần cập nhật.')
      if (kind === 'parents') return updateParent(selectedPerson.id, values as ParentFormValues)
      return updateStudent(selectedPerson.id, values as StudentFormValues)
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['branch-people'] })
      setIsCreateOpen(false)
      setSelectedPerson(null)
      setFormValues(getEmptyForm(kind))
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  })

  const openCreate = () => {
    setModalMode('create')
    setSelectedPerson(null)
    setFormValues(getEmptyForm(kind))
    setFormError(null)
    setIsCreateOpen(true)
  }

  const openEdit = (person: PersonItem) => {
    if (kind === 'teachers') return
    setModalMode('edit')
    setSelectedPerson(person)
    setFormValues(getEditForm(kind, person))
    setFormError(null)
    setIsCreateOpen(true)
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
      if (modalMode === 'create' && !values.password) {
        setFormError('Vui lòng nhập mật khẩu học sinh.')
        return
      }
      if (values.createParent && (!values.parentFullName.trim() || !values.parentPhone.trim())) {
        setFormError('Vui lòng nhập họ tên và số điện thoại phụ huynh.')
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
    if (kind === 'teachers') {
      return person.subjects.length > 0 ? person.subjects.join(', ') : 'Chưa có môn phụ trách'
    }
    if (kind === 'parents') {
      return `${person.relationship ? relationshipLabels[person.relationship] : 'Chưa rõ quan hệ'} · ${numberFormatter.format(person.studentCount)} học sinh`
    }
    return person.dateOfBirth ? `Sinh ngày ${formatDate(person.dateOfBirth)}` : 'Chưa có ngày sinh'
  }

  const renderCreateFields = () => {
    if (kind === 'teachers') {
      const values = formValues as TeacherFormValues
      return (
        <>
          <TextField label="Họ tên" value={values.fullName} onChange={(e) => updateField<TeacherFormValues, 'fullName'>('fullName', e.target.value)} required fullWidth />
          <TextField label="Email" type="email" value={values.email} onChange={(e) => updateField<TeacherFormValues, 'email'>('email', e.target.value)} required fullWidth />
          <TextField label="Mật khẩu" type="password" value={values.password} onChange={(e) => updateField<TeacherFormValues, 'password'>('password', e.target.value)} required fullWidth />
          <TextField label="Số điện thoại" value={values.phone} onChange={(e) => updateField<TeacherFormValues, 'phone'>('phone', e.target.value)} fullWidth />
          <TextField label="Ngày sinh" type="date" value={values.dateOfBirth} onChange={(e) => updateField<TeacherFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
          <TextField select label="Giới tính" value={values.gender} onChange={(e) => updateField<TeacherFormValues, 'gender'>('gender', e.target.value as TeacherFormValues['gender'])} fullWidth>
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField label="Môn phụ trách" placeholder="Toán, Tiếng Anh..." value={values.subjects} onChange={(e) => updateField<TeacherFormValues, 'subjects'>('subjects', e.target.value)} sx={s.fullRow} fullWidth />
          <TextField label="Ngày vào làm" type="date" value={values.joinDate} onChange={(e) => updateField<TeacherFormValues, 'joinDate'>('joinDate', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
        </>
      )
    }

    if (kind === 'parents') {
      const values = formValues as ParentFormValues
      const isEdit = modalMode === 'edit'
      return (
        <>
          <TextField label="Họ tên" value={values.fullName} onChange={(e) => updateField<ParentFormValues, 'fullName'>('fullName', e.target.value)} required fullWidth />
          <TextField label="Số điện thoại" value={values.phone} onChange={(e) => updateField<ParentFormValues, 'phone'>('phone', e.target.value)} required fullWidth />
          <TextField label="Email" type="email" value={values.email} onChange={(e) => updateField<ParentFormValues, 'email'>('email', e.target.value)} fullWidth />
          {!isEdit && (
            <TextField label="Mật khẩu" type="password" value={values.password} onChange={(e) => updateField<ParentFormValues, 'password'>('password', e.target.value)} placeholder="Bỏ trống để dùng mặc định" fullWidth />
          )}
          <TextField select label="Quan hệ" value={values.relationship} onChange={(e) => updateField<ParentFormValues, 'relationship'>('relationship', e.target.value as ParentFormValues['relationship'])} fullWidth>
            <MenuItem value="father">Bố</MenuItem>
            <MenuItem value="mother">Mẹ</MenuItem>
            <MenuItem value="guardian">Người giám hộ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField select label="Giới tính" value={values.gender} onChange={(e) => updateField<ParentFormValues, 'gender'>('gender', e.target.value as ParentFormValues['gender'])} fullWidth>
            <MenuItem value="">Chưa chọn</MenuItem>
            <MenuItem value="male">Nam</MenuItem>
            <MenuItem value="female">Nữ</MenuItem>
            <MenuItem value="other">Khác</MenuItem>
          </TextField>
          <TextField label="Ngày sinh" type="date" value={values.dateOfBirth} onChange={(e) => updateField<ParentFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
          <FormControl sx={s.fullRow} fullWidth>
            <InputLabel>Liên kết học sinh</InputLabel>
            <Select
              multiple
              value={values.studentIds}
              onChange={(e) => updateField<ParentFormValues, 'studentIds'>('studentIds', normalizeSelectedIds(e.target.value))}
              input={<OutlinedInput label="Liên kết học sinh" />}
              renderValue={(selected) =>
                selected
                  .map((id) => studentOptions.find((student) => student.id === id)?.fullName ?? id)
                  .join(', ')
              }
            >
              {studentOptionsQuery.isLoading && <MenuItem value="" disabled>Đang tải...</MenuItem>}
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
    return (
      <>
        <TextField label="Họ tên học sinh" value={values.fullName} onChange={(e) => updateField<StudentFormValues, 'fullName'>('fullName', e.target.value)} required fullWidth />
        <TextField label="Email" type="email" value={values.email} onChange={(e) => updateField<StudentFormValues, 'email'>('email', e.target.value)} fullWidth />
        {!isEdit && (
          <TextField label="Mật khẩu" type="password" value={values.password} onChange={(e) => updateField<StudentFormValues, 'password'>('password', e.target.value)} required fullWidth />
        )}
        <TextField label="Số điện thoại" value={values.phone} onChange={(e) => updateField<StudentFormValues, 'phone'>('phone', e.target.value)} fullWidth />
        <TextField label="Ngày sinh" type="date" value={values.dateOfBirth} onChange={(e) => updateField<StudentFormValues, 'dateOfBirth'>('dateOfBirth', e.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
        {!isEdit && (
          <FormControlLabel
            sx={s.fullRow}
            control={<Checkbox checked={values.createParent} onChange={(e) => updateField<StudentFormValues, 'createParent'>('createParent', e.target.checked)} />}
            label="Tạo phụ huynh kèm học sinh"
          />
        )}
        {!isEdit && values.createParent && (
          <>
            <TextField label="Họ tên phụ huynh" value={values.parentFullName} onChange={(e) => updateField<StudentFormValues, 'parentFullName'>('parentFullName', e.target.value)} required fullWidth />
            <TextField label="Số điện thoại phụ huynh" value={values.parentPhone} onChange={(e) => updateField<StudentFormValues, 'parentPhone'>('parentPhone', e.target.value)} required fullWidth />
            <TextField label="Email phụ huynh" type="email" value={values.parentEmail} onChange={(e) => updateField<StudentFormValues, 'parentEmail'>('parentEmail', e.target.value)} fullWidth />
            <TextField label="Mật khẩu phụ huynh" type="password" placeholder="Bỏ trống để dùng mặc định" value={values.parentPassword} onChange={(e) => updateField<StudentFormValues, 'parentPassword'>('parentPassword', e.target.value)} fullWidth />
            <TextField select label="Quan hệ" value={values.parentRelationship} onChange={(e) => updateField<StudentFormValues, 'parentRelationship'>('parentRelationship', e.target.value as StudentFormValues['parentRelationship'])} fullWidth>
              <MenuItem value="father">Bố</MenuItem>
              <MenuItem value="mother">Mẹ</MenuItem>
              <MenuItem value="guardian">Người giám hộ</MenuItem>
              <MenuItem value="other">Khác</MenuItem>
            </TextField>
          </>
        )}
      </>
    )
  }

  return (
    <Stack sx={s.page}>
      <Box sx={s.header}>
        <Box>
          <Typography variant="h4" fontWeight={900}>
            {copy.title}
          </Typography>
          <Typography variant="body2" sx={s.subtitle}>
            {copy.subtitle}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddRounded />} sx={s.primaryAction} onClick={openCreate}>
          {copy.createLabel}
        </Button>
      </Box>

      <Box sx={s.summaryGrid}>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Tổng hồ sơ</Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75}>{numberFormatter.format(summary.total)}</Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Đang hoạt động</Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75} color="success.main">{numberFormatter.format(summary.active)}</Typography>
        </Paper>
        <Paper elevation={0} sx={s.panel}>
          <Typography variant="body2" color="text.secondary">Tạm dừng</Typography>
          <Typography variant="h5" fontWeight={900} mt={0.75} color="text.secondary">{numberFormatter.format(summary.inactive)}</Typography>
        </Paper>
      </Box>

      <Box sx={s.toolbar}>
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

      {peopleQuery.isLoading ? (
        <Stack alignItems="center" py={8}>
          <CircularProgress />
        </Stack>
      ) : people.length === 0 ? (
        <Box sx={s.emptyState}>
          {copy.icon}
          <Typography variant="subtitle1" fontWeight={800} mt={1}>{copy.emptyTitle}</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>{copy.emptyBody}</Typography>
        </Box>
      ) : viewMode === 'card' ? (
        <Box sx={s.cardGrid}>
          {people.map((person) => (
            <Paper key={person.id} elevation={0} sx={s.personCard}>
              <Stack spacing={2}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={2}>
                  <Box minWidth={0}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                      <Box component="span" sx={s.codeBadge}>{person.userCode || 'N/A'}</Box>
                      {renderStatus(person)}
                    </Stack>
                    <Typography variant="h6" fontWeight={900} noWrap>{person.fullName}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{renderPersonDetail(person)}</Typography>
                  </Box>
                  {kind !== 'teachers' && (
                    <Tooltip title="Sửa hồ sơ">
                      <IconButton size="small" color="primary" onClick={() => openEdit(person)}>
                        <EditOutlined fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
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
                  {kind !== 'teachers' && <TableCell align="right">Thao tác</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {people.map((person) => (
                  <TableRow key={person.id} hover sx={s.tableRow}>
                    <TableCell>
                      <Stack spacing={0.75}>
                        <Typography fontWeight={800}>{person.fullName}</Typography>
                        <Box component="span" sx={s.codeBadge}>{person.userCode || 'N/A'}</Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Stack spacing={0.5}>
                        <Typography variant="body2">{person.phone || '-'}</Typography>
                        <Typography variant="body2" color="text.secondary">{person.email || '-'}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{renderPersonDetail(person)}</TableCell>
                    <TableCell>{formatDate(person.createdAt)}</TableCell>
                    <TableCell>{renderStatus(person)}</TableCell>
                    {kind !== 'teachers' && (
                      <TableCell align="right">
                        <Tooltip title="Sửa hồ sơ">
                          <IconButton size="small" color="primary" onClick={() => openEdit(person)}>
                            <EditOutlined fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    )}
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
          <Pagination page={meta.currentPage} count={meta.totalPages} color="primary" onChange={(_, value) => setPage(value)} />
        </Box>
      )}

      <Dialog open={isCreateOpen} onClose={() => setIsCreateOpen(false)} fullWidth maxWidth="md" PaperProps={{ sx: s.dialogPaper }}>
        <DialogTitle>
          <Typography variant="h6" fontWeight={900}>
            {modalMode === 'edit' ? `Cập nhật ${selectedPerson?.fullName ?? 'hồ sơ'}` : copy.createLabel}
          </Typography>
        </DialogTitle>
        <DialogContent dividers>
          {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
          <Box component="form" id="people-create-form" onSubmit={handleSubmit} sx={s.formGrid}>
            {renderCreateFields()}
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIsCreateOpen(false)}>Hủy</Button>
          <Button type="submit" form="people-create-form" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
            {createMutation.isPending || updateMutation.isPending
              ? 'Đang lưu...'
              : modalMode === 'edit'
                ? 'Lưu thay đổi'
                : 'Tạo mới'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
