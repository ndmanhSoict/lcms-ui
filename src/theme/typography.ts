const FONT_FAMILY = [
  '"Be Vietnam Pro"',
  '"Inter"',
  '"Roboto"',
  '"Helvetica Neue"',
  'Arial',
  'sans-serif',
].join(',')

const FONT_FAMILY_MONO = [
  '"JetBrains Mono"',
  '"Fira Code"',
  '"Consolas"',
  'monospace',
].join(',')

export const typography = {
  fontFamily: FONT_FAMILY,

  // ── Display ────────────────────────────────────────────────────
  // Tiêu đề trang lớn, hero section
  h1: {
    fontFamily: FONT_FAMILY,
    fontSize: '2.25rem',    // 36px
    fontWeight: 700,
    lineHeight: 1.25,
    letterSpacing: '-0.02em',
  },

  // Tiêu đề section chính
  h2: {
    fontFamily: FONT_FAMILY,
    fontSize: '1.875rem',   // 30px
    fontWeight: 700,
    lineHeight: 1.3,
    letterSpacing: '-0.01em',
  },

  // Tiêu đề card / panel lớn
  h3: {
    fontFamily: FONT_FAMILY,
    fontSize: '1.5rem',     // 24px
    fontWeight: 600,
    lineHeight: 1.35,
    letterSpacing: '-0.01em',
  },

  // Tiêu đề dialog / modal
  h4: {
    fontFamily: FONT_FAMILY,
    fontSize: '1.25rem',    // 20px
    fontWeight: 600,
    lineHeight: 1.4,
    letterSpacing: 0,
  },

  // Tiêu đề widget / sub-section
  h5: {
    fontFamily: FONT_FAMILY,
    fontSize: '1.125rem',   // 18px
    fontWeight: 600,
    lineHeight: 1.45,
    letterSpacing: 0,
  },

  // Label nhóm, section nhỏ
  h6: {
    fontFamily: FONT_FAMILY,
    fontSize: '1rem',       // 16px
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: 0,
  },

  // ── Body ───────────────────────────────────────────────────────
  // Nội dung chính
  body1: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.9375rem',  // 15px
    fontWeight: 400,
    lineHeight: 1.6,
    letterSpacing: 0,
  },

  // Nội dung phụ, mô tả, helper text
  body2: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.875rem',   // 14px
    fontWeight: 400,
    lineHeight: 1.57,
    letterSpacing: 0,
  },

  // ── UI ─────────────────────────────────────────────────────────
  // Nhãn nút bấm
  button: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.875rem',   // 14px
    fontWeight: 600,
    lineHeight: 1.75,
    letterSpacing: '0.02em',
    textTransform: 'none',
  },

  // Caption ảnh, timestamp, metadata
  caption: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.75rem',    // 12px
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: '0.01em',
  },

  // Nhãn trường form, tab, chip
  overline: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.6875rem',  // 11px
    fontWeight: 600,
    lineHeight: 1.5,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },

  // Phần giới thiệu, lead paragraph
  subtitle1: {
    fontFamily: FONT_FAMILY,
    fontSize: '1rem',       // 16px
    fontWeight: 500,
    lineHeight: 1.55,
    letterSpacing: 0,
  },

  // Mô tả ngắn bên dưới tiêu đề
  subtitle2: {
    fontFamily: FONT_FAMILY,
    fontSize: '0.875rem',   // 14px
    fontWeight: 500,
    lineHeight: 1.57,
    letterSpacing: 0,
  },

  // ── Custom ─────────────────────────────────────────────────────
  // Code / mã học sinh / mã lớp
  fontFamilyMono: FONT_FAMILY_MONO,
}

// Khai báo bổ sung để MUI nhận custom variant
declare module '@mui/material/styles' {
  interface TypographyVariants {
    fontFamilyMono: string
  }
  interface TypographyVariantsOptions {
    fontFamilyMono?: string
  }
}
