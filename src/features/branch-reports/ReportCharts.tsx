import { useId } from 'react'
import { Box, Stack, Tooltip, Typography } from '@mui/material'

const numberFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 1 })

export interface LineSeries {
  key: string
  label: string
  color: string
  format?: (value: number) => string
}

interface TrendPoint {
  label: string
  [key: string]: string | number
}

export function LineAreaChart({
  data,
  series,
  height = 270,
}: {
  data: TrendPoint[]
  series: LineSeries[]
  height?: number
}) {
  const gradientId = useId().replace(/:/g, '')
  const width = 900
  const padding = { top: 24, right: 20, bottom: 46, left: 52 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom
  const max = Math.max(
    ...data.flatMap((point) => series.map((item) => Number(point[item.key] ?? 0))),
    1
  )
  const x = (index: number) =>
    padding.left + (data.length <= 1 ? chartWidth / 2 : (index / (data.length - 1)) * chartWidth)
  const y = (value: number) => padding.top + chartHeight - (value / max) * chartHeight
  const labelStep = Math.max(1, Math.ceil(data.length / 8))

  return (
    <Box>
      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap mb={1.5}>
        {series.map((item) => (
          <Stack key={item.key} direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: item.color }} />
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {item.label}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Box sx={{ width: '100%', overflow: 'hidden' }}>
        <Box
          component="svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={series.map((item) => item.label).join(' và ')}
          sx={{ width: '100%', minWidth: { xs: 620, md: 0 }, display: 'block' }}
        >
          <defs>
            {series.map((item, index) => (
              <linearGradient
                key={item.key}
                id={`${gradientId}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={item.color} stopOpacity="0.24" />
                <stop offset="100%" stopColor={item.color} stopOpacity="0.01" />
              </linearGradient>
            ))}
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const gridY = padding.top + chartHeight * ratio
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={gridY}
                  y2={gridY}
                  stroke="#E2E8F0"
                  strokeDasharray="4 6"
                />
                <text
                  x={padding.left - 10}
                  y={gridY + 4}
                  textAnchor="end"
                  fill="#94A3B8"
                  fontSize="11"
                >
                  {numberFormatter.format(max * (1 - ratio))}
                </text>
              </g>
            )
          })}

          {series.map((item, seriesIndex) => {
            const points = data.map((point, index) => ({
              x: x(index),
              y: y(Number(point[item.key] ?? 0)),
              value: Number(point[item.key] ?? 0),
              label: point.label,
            }))
            const line = points.map((point) => `${point.x},${point.y}`).join(' ')
            const area = `${padding.left},${padding.top + chartHeight} ${line} ${
              width - padding.right
            },${padding.top + chartHeight}`

            return (
              <g key={item.key}>
                <polygon points={area} fill={`url(#${gradientId}-${seriesIndex})`} />
                <polyline
                  points={line}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {points.map((point) => (
                  <circle
                    key={`${item.key}-${point.label}`}
                    cx={point.x}
                    cy={point.y}
                    r="4"
                    fill="#fff"
                    stroke={item.color}
                    strokeWidth="3"
                  >
                    <title>
                      {point.label}:{' '}
                      {item.format?.(point.value) ?? numberFormatter.format(point.value)}
                    </title>
                  </circle>
                ))}
              </g>
            )
          })}

          {data.map((point, index) =>
            index % labelStep === 0 || index === data.length - 1 ? (
              <text
                key={`${point.label}-${index}`}
                x={x(index)}
                y={height - 14}
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
              >
                {point.label}
              </text>
            ) : null
          )}
        </Box>
      </Box>
    </Box>
  )
}

export function StackedBarChart({
  data,
  firstKey,
  secondKey,
  firstLabel,
  secondLabel,
  firstColor,
  secondColor,
}: {
  data: TrendPoint[]
  firstKey: string
  secondKey: string
  firstLabel: string
  secondLabel: string
  firstColor: string
  secondColor: string
}) {
  const max = Math.max(
    ...data.map((item) => Number(item[firstKey] ?? 0) + Number(item[secondKey] ?? 0)),
    1
  )
  const showEvery = Math.max(1, Math.ceil(data.length / 12))

  return (
    <Box>
      <Stack direction="row" spacing={2} mb={2}>
        {[
          [firstLabel, firstColor],
          [secondLabel, secondColor],
        ].map(([label, color]) => (
          <Stack key={label} direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 9, height: 9, borderRadius: 0.75, bgcolor: color }} />
            <Typography variant="caption" color="text.secondary" fontWeight={700}>
              {label}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Box sx={{ overflowX: 'auto', pb: 0.5 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${data.length}, minmax(20px, 1fr))`,
            gap: { xs: 0.75, md: 1 },
            alignItems: 'end',
            minWidth: data.length > 16 ? 720 : 0,
            height: 230,
          }}
        >
          {data.map((item, index) => {
            const first = Number(item[firstKey] ?? 0)
            const second = Number(item[secondKey] ?? 0)
            const total = first + second
            const totalHeight = Math.max(total ? (total / max) * 176 : 3, 3)
            const firstHeight = total ? (first / total) * totalHeight : 0
            const secondHeight = total ? (second / total) * totalHeight : totalHeight

            return (
              <Stack
                key={`${item.label}-${index}`}
                alignItems="center"
                justifyContent="flex-end"
                height="100%"
              >
                <Tooltip
                  arrow
                  title={`${item.label}: ${firstLabel} ${numberFormatter.format(first)}, ${secondLabel} ${numberFormatter.format(second)}`}
                >
                  <Box
                    sx={{
                      width: '100%',
                      maxWidth: 34,
                      height: totalHeight,
                      borderRadius: '8px 8px 3px 3px',
                      overflow: 'hidden',
                      bgcolor: '#F1F5F9',
                      display: 'flex',
                      flexDirection: 'column-reverse',
                      cursor: 'help',
                      transition: 'transform 180ms ease',
                      '&:hover': { transform: 'translateY(-4px)' },
                    }}
                  >
                    <Box sx={{ height: firstHeight, bgcolor: firstColor }} />
                    <Box sx={{ height: secondHeight, bgcolor: secondColor }} />
                  </Box>
                </Tooltip>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  mt={1}
                  sx={{ fontSize: 10, minHeight: 15 }}
                >
                  {index % showEvery === 0 || index === data.length - 1 ? item.label : ''}
                </Typography>
              </Stack>
            )
          })}
        </Box>
      </Box>
    </Box>
  )
}

export function DonutChart({
  items,
  colors,
  labels,
}: {
  items: { status: string; count: number }[]
  colors: Record<string, string>
  labels: Record<string, string>
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0)
  let cursor = 0
  const stops = items.map((item) => {
    const start = cursor
    cursor += total ? (item.count / total) * 100 : 0
    return `${colors[item.status] ?? '#94A3B8'} ${start}% ${cursor}%`
  })

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems="center">
      <Tooltip title={`Tổng ${numberFormatter.format(total)} bản ghi`} arrow>
        <Box
          sx={{
            width: 178,
            height: 178,
            borderRadius: '50%',
            background: total ? `conic-gradient(${stops.join(',')})` : '#E2E8F0',
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            boxShadow: 'inset 0 0 0 1px rgba(15,23,42,0.04)',
            transition: 'transform 220ms ease',
            '&:hover': { transform: 'rotate(-2deg) scale(1.02)' },
          }}
        >
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{ width: 112, height: 112, borderRadius: '50%', bgcolor: 'background.paper' }}
          >
            <Typography variant="h4" fontWeight={900}>
              {numberFormatter.format(total)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              tổng cộng
            </Typography>
          </Stack>
        </Box>
      </Tooltip>

      <Stack spacing={1.25} width="100%">
        {items.length ? (
          items.map((item) => (
            <Tooltip
              key={item.status}
              arrow
              title={`${total ? numberFormatter.format((item.count / total) * 100) : 0}% tổng số`}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={2}
                sx={{ cursor: 'help' }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: colors[item.status] ?? '#94A3B8',
                    }}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {labels[item.status] ?? item.status}
                  </Typography>
                </Stack>
                <Typography variant="body2" fontWeight={900}>
                  {numberFormatter.format(item.count)}
                </Typography>
              </Stack>
            </Tooltip>
          ))
        ) : (
          <Typography variant="body2" color="text.secondary">
            Chưa có dữ liệu trong kỳ này.
          </Typography>
        )}
      </Stack>
    </Stack>
  )
}

export function HorizontalBars({
  items,
  getLabel,
  getValue,
  getHelper,
  maxValue,
  color = '#4F8EF7',
  formatValue = (value) => numberFormatter.format(value),
}: {
  items: unknown[]
  getLabel: (item: never) => string
  getValue: (item: never) => number
  getHelper?: (item: never) => string
  maxValue?: number
  color?: string
  formatValue?: (value: number) => string
}) {
  const maximum = maxValue ?? Math.max(...items.map((item) => getValue(item as never)), 1)

  if (!items.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        Chưa có dữ liệu trong kỳ báo cáo.
      </Typography>
    )
  }

  return (
    <Stack spacing={1.75}>
      {items.map((item, index) => {
        const value = getValue(item as never)
        const label = getLabel(item as never)
        const helper = getHelper?.(item as never)

        return (
          <Tooltip key={`${label}-${index}`} arrow title={`${label}: ${formatValue(value)}`}>
            <Box sx={{ cursor: 'help' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="baseline" gap={2}>
                <Box minWidth={0}>
                  <Typography variant="body2" fontWeight={800} noWrap>
                    {label}
                  </Typography>
                  {helper && (
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {helper}
                    </Typography>
                  )}
                </Box>
                <Typography variant="body2" fontWeight={900} whiteSpace="nowrap">
                  {formatValue(value)}
                </Typography>
              </Stack>
              <Box
                sx={{
                  mt: 0.75,
                  height: 8,
                  borderRadius: 99,
                  bgcolor: '#EEF2F7',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: `${Math.max(value ? 5 : 0, Math.min(100, (value / maximum) * 100))}%`,
                    bgcolor: color,
                    borderRadius: 99,
                    transition: 'width 500ms ease',
                  }}
                />
              </Box>
            </Box>
          </Tooltip>
        )
      })}
    </Stack>
  )
}
