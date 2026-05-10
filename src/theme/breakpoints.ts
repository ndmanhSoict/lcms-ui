// Breakpoints căn theo LCMS-Tongquan.md — Section 7 & 8:
//   Mobile   ≤ 767px  → Student, Parent      (mobile-first)
//   Tablet   768–1279px → Tất cả
//   Desktop  ≥ 1280px → Admin, Teacher       (ưu tiên cao nhất)

export const breakpoints = {
  values: {
    xs:  0,     // mobile nhỏ (< 480px)
    sm:  480,   // mobile lớn / phablet
    md:  768,   // tablet (điểm bẻ gãy chính cho Student/Parent)
    lg:  1024,  // laptop / tablet nằm ngang
    xl:  1280,  // desktop — ngưỡng ưu tiên cho Admin/Teacher
    xxl: 1536,  // màn hình rộng
  },
}

// Module augmentation — thêm breakpoint xxl vào hệ thống MUI
declare module '@mui/material/styles' {
  interface BreakpointOverrides {
    xxl: true
  }
}

// Semantic aliases — dùng trong logic phân role
export const bp = {
  mobileOnly:  'xs' as const,   // < 480
  tabletUp:    'md' as const,   // ≥ 768 — Student/Parent bắt đầu thấy layout đầy đủ
  desktopUp:   'xl' as const,   // ≥ 1280 — Admin/Teacher sidebar + content
} as const
