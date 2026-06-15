const VNPAY_DEBUG_STORAGE_KEY = 'lcms:vnpay-debug-logs'

type VnpayDebugEntry = {
  at: string
  label: string
  payload: unknown
}

function getUrlBase() {
  return typeof window === 'undefined' ? 'http://localhost' : window.location.origin
}

function readStoredLogs(): VnpayDebugEntry[] {
  if (typeof window === 'undefined') return []

  try {
    const rawLogs = window.sessionStorage.getItem(VNPAY_DEBUG_STORAGE_KEY)
    const parsedLogs = rawLogs ? JSON.parse(rawLogs) : []
    return Array.isArray(parsedLogs) ? parsedLogs : []
  } catch {
    return []
  }
}

function writeStoredLogs(logs: VnpayDebugEntry[]) {
  if (typeof window === 'undefined') return

  window.sessionStorage.setItem(VNPAY_DEBUG_STORAGE_KEY, JSON.stringify(logs.slice(-30)))
}

export function getUrlQueryParams(url: string) {
  try {
    const parsedUrl = new URL(url, getUrlBase())
    return Object.fromEntries(parsedUrl.searchParams.entries())
  } catch (error) {
    return {
      parse_error: error instanceof Error ? error.message : String(error),
    }
  }
}

export function logVnpayDebug(label: string, payload: unknown) {
  const entry: VnpayDebugEntry = {
    at: new Date().toISOString(),
    label,
    payload,
  }

  console.warn(label, payload)
  writeStoredLogs([...readStoredLogs(), entry])
}

export function flushVnpayDebugLogs(label = '[FE][VNPay][stored debug logs]') {
  const logs = readStoredLogs()
  if (!logs.length) return

  console.warn(label, logs)
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem(VNPAY_DEBUG_STORAGE_KEY)
  }
}

export function logVnpayUrlQueryParams(label: string, url: string) {
  try {
    const parsedUrl = new URL(url, getUrlBase())
    logVnpayDebug(label, {
      url,
      query_string: parsedUrl.search,
      query_params: Object.fromEntries(parsedUrl.searchParams.entries()),
    })
  } catch (error) {
    logVnpayDebug(label, {
      url,
      error: error instanceof Error ? error.message : String(error),
    })
  }
}
