import { Fragment, useMemo } from 'react'
import { Box } from '@mui/material'
import katex from 'katex'
import 'katex/dist/katex.min.css'

type MathSegment =
  | { type: 'text'; value: string }
  | { type: 'math'; value: string; displayMode: boolean }

const DELIMITERS = [
  { open: '$$', close: '$$', displayMode: true },
  { open: '\\[', close: '\\]', displayMode: true },
  { open: '\\(', close: '\\)', displayMode: false },
  { open: '$', close: '$', displayMode: false },
]

function findNextDelimiter(text: string, start: number) {
  let match:
    | {
        delimiter: (typeof DELIMITERS)[number]
        index: number
      }
    | null = null

  for (const delimiter of DELIMITERS) {
    const index = text.indexOf(delimiter.open, start)
    if (index >= 0 && (!match || index < match.index)) {
      match = { delimiter, index }
    }
  }

  return match
}

function parseMathText(text: string): MathSegment[] {
  const segments: MathSegment[] = []
  let cursor = 0

  while (cursor < text.length) {
    const next = findNextDelimiter(text, cursor)
    if (!next) {
      segments.push({ type: 'text', value: text.slice(cursor) })
      break
    }

    if (next.index > cursor) {
      segments.push({ type: 'text', value: text.slice(cursor, next.index) })
    }

    const contentStart = next.index + next.delimiter.open.length
    const contentEnd = text.indexOf(next.delimiter.close, contentStart)

    if (contentEnd < 0) {
      segments.push({ type: 'text', value: text.slice(next.index) })
      break
    }

    segments.push({
      type: 'math',
      value: text.slice(contentStart, contentEnd),
      displayMode: next.delimiter.displayMode,
    })
    cursor = contentEnd + next.delimiter.close.length
  }

  return segments
}

function renderMath(value: string, displayMode: boolean) {
  return katex.renderToString(value, {
    displayMode,
    throwOnError: false,
    strict: false,
    output: 'htmlAndMathml',
  })
}

export function MathText({ text }: { text: string }) {
  const segments = useMemo(() => parseMathText(text), [text])

  return (
    <Box component="span" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
      {segments.map((segment, index) => (
        <Fragment key={`${segment.type}-${index}`}>
          {segment.type === 'text' ? (
            segment.value
          ) : (
            <Box
              component={segment.displayMode ? 'div' : 'span'}
              dangerouslySetInnerHTML={{ __html: renderMath(segment.value, segment.displayMode) }}
              sx={segment.displayMode ? { my: 1, overflowX: 'auto' } : undefined}
            />
          )}
        </Fragment>
      ))}
    </Box>
  )
}
