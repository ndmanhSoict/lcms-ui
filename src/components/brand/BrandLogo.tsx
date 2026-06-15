import { useId } from 'react'

interface BrandLogoProps {
  variant?: 'default' | 'inverse'
  width?: number | string
  className?: string
}

export default function BrandLogo({
  variant = 'default',
  width = 132,
  className,
}: BrandLogoProps) {
  const gradientId = useId().replace(/:/g, '')
  const wordmarkFill = variant === 'inverse' ? '#FFFFFF' : `url(#${gradientId})`

  return (
    <svg
      aria-label="LCMS"
      className={className}
      role="img"
      viewBox="0 0 246 72"
      width={width}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradientId} x1="8" x2="238" y1="8" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F8EF7" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>

      <rect
        width="72"
        height="72"
        rx="20"
        fill={variant === 'inverse' ? 'rgba(255, 255, 255, 0.16)' : `url(#${gradientId})`}
        stroke={variant === 'inverse' ? 'rgba(255, 255, 255, 0.3)' : 'none'}
      />

      <path
        d="M17 22.5c7.1 0 13.4 2.1 19 6.4 5.6-4.3 11.9-6.4 19-6.4v27.2c-7.4 0-13.7 2-19 6-5.3-4-11.6-6-19-6V22.5Z"
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="4"
      />
      <path
        d="M36 29v26.7M24 31.5c3.5.4 6.7 1.5 9.4 3.3M48 31.5c-3.5.4-6.7 1.5-9.4 3.3"
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeWidth="3"
      />

      <text
        x="88"
        y="51"
        fill={wordmarkFill}
        fontFamily="'Be Vietnam Pro', Inter, Arial, sans-serif"
        fontSize="43"
        fontWeight="900"
        letterSpacing="-2"
      >
        LCMS
      </text>
    </svg>
  )
}
