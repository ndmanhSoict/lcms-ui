// Base unit: 8px — chuẩn MUI, chia hết cho 2/4 dễ căn chỉnh
// MUI spacing(n) = n * 8px
// Ví dụ: spacing(2) = 16px, spacing(3) = 24px

export const SPACING_BASE = 8

// Named tokens — dùng trực tiếp trong sx={{ p: space.md }} hoặc styled
// Giá trị là bội số của spacing base (truyền thẳng vào MUI spacing)
export const space = {
  // ── Micro ────────────────────────────────────────────────
  px:   '1px',   // border, divider offset
  '0':    0,
  '0.5':  0.5,   // 4px  — icon gap, badge nudge
  '1':    1,     // 8px  — inline gap nhỏ nhất

  // ── Tight ────────────────────────────────────────────────
  '1.5':  1.5,   // 12px — gap giữa icon và label
  '2':    2,     // 16px — padding chip, badge
  '2.5':  2.5,   // 20px
  '3':    3,     // 24px — padding card nội dung (tối thiểu theo doc)

  // ── Base ─────────────────────────────────────────────────
  '4':    4,     // 32px — khoảng cách giữa các section nhỏ
  '5':    5,     // 40px
  '6':    6,     // 48px — padding section

  // ── Comfortable ──────────────────────────────────────────
  '8':    8,     // 64px — spacing section lớn
  '10':  10,     // 80px
  '12':  12,     // 96px

  // ── Spacious ─────────────────────────────────────────────
  '16':  16,     // 128px — hero section padding
  '20':  20,     // 160px
  '24':  24,     // 192px
} as const

// Semantic spacing — dùng cho layout cụ thể
export const layout = {
  // Sidebar
  sidebarWidth:         240,   // px — sidebar mở
  sidebarCollapsed:     64,    // px — sidebar thu gọn
  // Header
  headerHeight:         64,    // px
  // Content
  contentPadding:       3,     // spacing(3) = 24px — padding nội dung trang
  contentPaddingMobile: 2,     // spacing(2) = 16px
  cardPadding:          3,     // spacing(3) = 24px
  // Gutter
  gridGutter:           3,     // spacing(3) = 24px — khoảng cách giữa grid items
  gridGutterMobile:     2,
  // Border radius (px) — từ doc: "12–16px"
  radiusCard:           16,
  radiusButton:         8,
  radiusChip:           6,
  radiusInput:          8,
  radiusDialog:         16,
} as const
