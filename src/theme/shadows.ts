// MUI yêu cầu đúng 25 giá trị (index 0–24)
// Dùng shadow xanh nhạt để phù hợp với tông primary #4F8EF7

const SHADOW_COLOR = '79, 142, 247'  // RGB của #4F8EF7

const shadow = (
  y: number,
  blur: number,
  spread: number,
  alpha: number,
  yAmbient = y * 2,
  blurAmbient = blur * 1.5,
  alphaAmbient = alpha * 0.5,
) =>
  `0 ${y}px ${blur}px ${spread}px rgba(${SHADOW_COLOR}, ${alpha}),` +
  `0 ${yAmbient}px ${blurAmbient}px 0 rgba(${SHADOW_COLOR}, ${alphaAmbient})`

export const shadows: [
  'none',
  string, string, string, string,
  string, string, string, string,
  string, string, string, string,
  string, string, string, string,
  string, string, string, string,
  string, string, string, string,
] = [
  'none',                                // 0 — sem: flat, no elevation
  shadow(1,  3,  0, 0.06),              // 1 — xs: chip, badge, subtle border
  shadow(1,  4,  0, 0.08),              // 2 — sm: input hover, table row hover
  shadow(2,  6,  0, 0.10),              // 3 — card default (border-radius 12–16px)
  shadow(3,  8,  0, 0.10),              // 4 — card hover
  shadow(3, 10,  0, 0.11),              // 5
  shadow(4, 12,  0, 0.12),              // 6 — md: card elevated, menu dropdown
  shadow(4, 14,  0, 0.12),              // 7
  shadow(5, 16,  0, 0.13),              // 8 — sticky header
  shadow(5, 18,  0, 0.13),              // 9
  shadow(6, 20,  0, 0.13),              // 10
  shadow(6, 22,  0, 0.14),             // 11
  shadow(7, 24,  0, 0.14),             // 12 — lg: dialog, modal backdrop
  shadow(7, 26,  0, 0.14),             // 13
  shadow(8, 28,  0, 0.15),             // 14
  shadow(8, 30,  0, 0.15),             // 15
  shadow(9, 32,  0, 0.15),             // 16 — drawer
  shadow(9, 34,  0, 0.16),             // 17
  shadow(10, 36, 0, 0.16),             // 18
  shadow(10, 38, 0, 0.16),             // 19
  shadow(11, 40, 0, 0.17),             // 20
  shadow(11, 42, 0, 0.17),             // 21
  shadow(12, 44, 0, 0.17),             // 22
  shadow(12, 46, 0, 0.18),             // 23
  shadow(13, 48, 0, 0.18),             // 24 — xl: fullscreen overlay
]

// Semantic aliases — dùng trong sx prop hoặc styled
export const shadowTokens = {
  card:    3,   // default card
  cardHover: 4,
  menu:    6,   // dropdown, popover
  sticky:  8,   // sticky header/fab
  dialog: 12,   // modal/dialog
  drawer: 16,
} as const
