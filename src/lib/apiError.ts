import { AxiosError, type AxiosResponse } from 'axios'

type ApiErrorDetail = {
  path?: Array<string | number>
  message?: string
}

type ApiErrorBody = {
  message?: string
  code?: string
  details?: ApiErrorDetail[] | Record<string, unknown>
}

type ApiSuccessBody = {
  message?: string
}

const FALLBACK_MESSAGE = 'Thao tác chưa thành công. Vui lòng kiểm tra dữ liệu và thử lại.'

const SUCCESS_MESSAGE_BY_METHOD: Record<string, string> = {
  post: 'Tạo mới thành công.',
  put: 'Cập nhật thành công.',
  patch: 'Cập nhật thành công.',
  delete: 'Xóa thành công.',
}

const FIELD_LABELS: Record<string, string> = {
  email: 'Email',
  ownerEmail: 'Email chủ cơ sở',
  phone: 'Số điện thoại',
  fullName: 'Họ tên',
  password: 'Mật khẩu',
  branchId: 'Cơ sở',
}

function normalizeServerMessage(message?: string) {
  if (!message) return ''

  return message
    .replace(/^Dữ liệu không hợp lệ:\s*/i, '')
    .replace(/\bbody\./g, '')
    .replace(/\bquery\./g, '')
    .replace(/\bparams\./g, '')
    .replace(/\bownerEmail\b/g, 'Email chủ cơ sở')
    .replace(/\bemail\b/g, 'Email')
    .replace(/\bphone\b/g, 'Số điện thoại')
    .replace(/\bfullName\b/g, 'Họ tên')
    .replace(/\bpassword\b/g, 'Mật khẩu')
}

function getDetailMessage(details?: ApiErrorBody['details']) {
  if (!Array.isArray(details)) return ''

  return details
    .map((detail) => {
      const rawField = detail.path?.filter((part) => part !== 'body').pop()?.toString()
      const field = rawField ? (FIELD_LABELS[rawField] ?? rawField) : ''
      const message = detail.message ? normalizeServerMessage(detail.message) : ''
      return [field, message].filter(Boolean).join(': ')
    })
    .filter(Boolean)
    .join(', ')
}

export function getApiErrorMessage(error: unknown, fallback = FALLBACK_MESSAGE) {
  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiErrorBody | undefined
    const detailMessage = getDetailMessage(body?.details)
    const serverMessage = normalizeServerMessage(body?.message)
    const message = detailMessage || serverMessage

    if (message) return message

    if (body?.code === 'DUPLICATE_KEY') {
      return 'Dữ liệu bị trùng. Vui lòng kiểm tra email, số điện thoại hoặc mã định danh.'
    }
  }

  if (error instanceof Error && error.message) return normalizeServerMessage(error.message)

  return fallback
}

export function getApiSuccessMessage(response: AxiosResponse) {
  const body = response.data as ApiSuccessBody | undefined
  const serverMessage = body?.message?.trim()

  if (serverMessage && serverMessage.toLowerCase() !== 'thành công') {
    return serverMessage
  }

  const method = response.config.method?.toLowerCase() ?? ''
  return SUCCESS_MESSAGE_BY_METHOD[method] ?? 'Thao tác thành công.'
}
