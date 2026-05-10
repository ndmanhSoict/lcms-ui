// ── Raw color tokens ─────────────────────────────────────────────
// Nguồn: LCMS-Tongquan.md — Section 8 (Design Direction đã xác nhận)

const COLORS = {
  // Primary — Xanh dương tươi: năng lượng, tin tưởng
  blue50:  '#EFF6FF',
  blue100: '#DBEAFE',
  blue300: '#93C5FD',
  blue400: '#60A5FA',
  blue500: '#4F8EF7',  // ← main
  blue600: '#2563EB',
  blue700: '#1D4ED8',

  // Secondary — Tím: sáng tạo, học thuật
  violet50:  '#F5F3FF',
  violet100: '#EDE9FE',
  violet300: '#C4B5FD',
  violet400: '#A78BFA',
  violet500: '#7C3AED',  // ← main
  violet600: '#6D28D9',
  violet700: '#5B21B6',

  // Accent — Vàng cam: điểm nhấn, thông báo
  amber50:  '#FFFBEB',
  amber100: '#FEF3C7',
  amber300: '#FCD34D',
  amber400: '#FBBF24',
  amber500: '#F59E0B',  // ← main
  amber600: '#D97706',
  amber700: '#B45309',

  // Success — Xanh lá: điểm tốt, đã nộp, hiện diện
  emerald50:  '#ECFDF5',
  emerald100: '#D1FAE5',
  emerald300: '#6EE7B7',
  emerald400: '#34D399',
  emerald500: '#10B981',  // ← main
  emerald600: '#059669',
  emerald700: '#047857',

  // Warning — Cam: cảnh báo nhẹ
  orange50:  '#FFF7ED',
  orange100: '#FFEDD5',
  orange300: '#FDB97D',  // typo-safe alias
  orange400: '#FB923C',
  orange500: '#F97316',  // ← main
  orange600: '#EA580C',
  orange700: '#C2410C',

  // Error — Đỏ: lỗi, vắng học, quá hạn
  red50:  '#FEF2F2',
  red100: '#FEE2E2',
  red300: '#FCA5A5',
  red400: '#F87171',
  red500: '#EF4444',  // ← main
  red600: '#DC2626',
  red700: '#B91C1C',

  // Neutral — Slate scale
  slate50:  '#F8FAFC',  // background
  slate100: '#F1F5F9',
  slate200: '#E2E8F0',  // divider
  slate300: '#CBD5E1',
  slate400: '#94A3B8',  // text disabled
  slate500: '#64748B',  // text secondary / muted
  slate600: '#475569',
  slate700: '#334155',
  slate800: '#1E293B',  // text primary
  slate900: '#0F172A',

  white: '#FFFFFF',
} as const

// ── Gradients ────────────────────────────────────────────────────
// Dùng cho hero card, CTA button — không dùng trên nền trắng thông thường

export const gradients = {
  // Card nổi bật / header trang
  primary: `linear-gradient(135deg, ${COLORS.blue500} 0%, ${COLORS.violet500} 100%)`,
  // Card học phí / tài chính
  finance: `linear-gradient(135deg, ${COLORS.amber500} 0%, ${COLORS.red500} 100%)`,
  // Card điểm số / thành tích
  score: `linear-gradient(135deg, ${COLORS.emerald500} 0%, ${COLORS.blue500} 100%)`,
  // Card cảnh báo / nhắc nhở
  alert: `linear-gradient(135deg, ${COLORS.orange500} 0%, ${COLORS.amber500} 100%)`,
} as const

// ── MUI Palette ──────────────────────────────────────────────────

export const palette = {
  mode: 'light' as const,

  primary: {
    light:        COLORS.blue300,
    main:         COLORS.blue500,
    dark:         COLORS.blue700,
    contrastText: COLORS.white,
  },

  secondary: {
    light:        COLORS.violet300,
    main:         COLORS.violet500,
    dark:         COLORS.violet700,
    contrastText: COLORS.white,
  },

  // Accent không có slot riêng trong MUI — khai báo qua module augmentation bên dưới
  accent: {
    light:        COLORS.amber300,
    main:         COLORS.amber500,
    dark:         COLORS.amber700,
    contrastText: COLORS.white,
  },

  error: {
    light:        COLORS.red300,
    main:         COLORS.red500,
    dark:         COLORS.red700,
    contrastText: COLORS.white,
  },

  warning: {
    light:        COLORS.orange300,
    main:         COLORS.orange500,
    dark:         COLORS.orange700,
    contrastText: COLORS.white,
  },

  success: {
    light:        COLORS.emerald300,
    main:         COLORS.emerald500,
    dark:         COLORS.emerald700,
    contrastText: COLORS.white,
  },

  info: {
    light:        COLORS.blue300,
    main:         COLORS.blue400,
    dark:         COLORS.blue600,
    contrastText: COLORS.white,
  },

  background: {
    default: COLORS.slate50,   // #F8FAFC — nền nhẹ mắt
    paper:   COLORS.white,     // card, dialog, surface
  },

  text: {
    primary:   COLORS.slate800,  // #1E293B — dễ đọc
    secondary: COLORS.slate500,  // #64748B — muted
    disabled:  COLORS.slate400,  // #94A3B8
  },

  divider: COLORS.slate200,  // #E2E8F0

  // Màu semantic dùng trực tiếp trong component (badge, chip, icon)
  semantic: {
    attendancePresent: COLORS.emerald500,
    attendanceAbsent:  COLORS.red500,
    attendanceLate:    COLORS.orange500,
    attendanceExcused: COLORS.blue400,

    invoicePending:  COLORS.amber500,
    invoicePaid:     COLORS.emerald500,
    invoiceOverdue:  COLORS.red500,
    invoicePartial:  COLORS.blue400,

    classActive: COLORS.emerald500,
    classClosed: COLORS.slate400,

    roleSO:      COLORS.violet500,
    roleBO:      COLORS.blue500,
    roleStaff:   COLORS.blue300,
    roleTeacher: COLORS.emerald500,
    roleStudent: COLORS.amber500,
    roleParent:  COLORS.orange400,
  },
}

// ── Module augmentation — mở rộng Palette của MUI ────────────────

declare module '@mui/material/styles' {
  interface Palette {
    accent: {
      light: string
      main: string
      dark: string
      contrastText: string
    }
    semantic: typeof palette.semantic
    gradient: typeof gradients
  }

  interface PaletteOptions {
    accent?: {
      light?: string
      main: string
      dark?: string
      contrastText?: string
    }
    semantic?: Partial<typeof palette.semantic>
    gradient?: Partial<typeof gradients>
  }
}
