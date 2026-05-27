export interface Measurements {
  heightCm: number | ''
  chestCm:  number | ''
  waistCm:  number | ''
  hipCm:    number | ''
}

export interface SizeRecommendation {
  size:       string
  confidence: 'perfect' | 'good' | 'estimate'
  fitNote:    string  // e.g. "Based on chest + waist"
  lengthNote: string  // e.g. "Falls below the knee at your height"
}

type SizeDims = { chest: number; waist: number; hip: number }

// Standard body measurements per size (cm)
const STANDARD: Record<string, SizeDims> = {
  XS:  { chest: 80,  waist: 62, hip: 88  },
  S:   { chest: 84,  waist: 66, hip: 92  },
  M:   { chest: 88,  waist: 70, hip: 96  },
  L:   { chest: 96,  waist: 78, hip: 104 },
  XL:  { chest: 104, waist: 86, hip: 112 },
  XXL: { chest: 108, waist: 90, hip: 116 },
}

// Describe where a garment of `lengthCm` falls on a person of `heightCm`
function hemDescription(heightCm: number, lengthCm: number): string {
  const fromFloor = heightCm - lengthCm
  const ratio = fromFloor / heightCm
  if (ratio <= 0.03) return 'floor-length'
  if (ratio <= 0.10) return 'ankle-length'
  if (ratio <= 0.20) return 'calf-length'
  if (ratio <= 0.30) return 'below the knee'
  if (ratio <= 0.40) return 'at the knee'
  if (ratio <= 0.52) return 'above the knee'
  if (ratio <= 0.62) return 'mid-thigh'
  return 'very short / micro'
}

export function recommendSize(
  m: Measurements,
  availableSizes: string[],
  sizingChart?: Record<string, { chest: number; waist: number; hip: number; length: number }>,
): SizeRecommendation | null {
  const chest = m.chestCm  !== '' ? Number(m.chestCm)  : null
  const waist = m.waistCm  !== '' ? Number(m.waistCm)  : null
  const hip   = m.hipCm    !== '' ? Number(m.hipCm)    : null
  const height = m.heightCm !== '' ? Number(m.heightCm) : null

  if (!chest && !waist && !hip) return null

  // Build chart entries: prefer product-specific chart, fall back to standard
  const chart = availableSizes
    .filter(s => sizingChart ? !!sizingChart[s] : !!STANDARD[s])
    .map(s => ({
      size: s,
      ...(sizingChart?.[s] ?? STANDARD[s]),
    }))

  if (chart.length === 0) return null

  // Score by average absolute deviation across provided measurements
  const scored = chart.map(spec => {
    let total = 0, count = 0
    if (chest) { total += Math.abs(chest - spec.chest); count++ }
    if (waist) { total += Math.abs(waist - spec.waist); count++ }
    if (hip)   { total += Math.abs(hip   - spec.hip);   count++ }
    return { size: spec.size, avgDiff: count > 0 ? total / count : 999 }
  })
  scored.sort((a, b) => a.avgDiff - b.avgDiff)

  const best = scored[0]
  const confidence: SizeRecommendation['confidence'] =
    best.avgDiff < 3 ? 'perfect' :
    best.avgDiff < 8 ? 'good'    : 'estimate'

  // Which measurements contributed
  const parts: string[] = []
  if (chest) parts.push('chest')
  if (waist) parts.push('waist')
  if (hip)   parts.push('hips')
  const fitNote = `Based on your ${parts.join(' & ')}`

  // Height-based length note
  let lengthNote = ''
  const spec = chart.find(c => c.size === best.size)
  if (height && spec && 'length' in spec && (spec as { length?: number }).length) {
    const len = (spec as { length: number }).length
    const hem = hemDescription(height, len)
    lengthNote = `At your height, this piece will fall ${hem}`
    if (height < 160)
      lengthNote += ' — petite note: length items may run slightly long'
    else if (height > 175)
      lengthNote += ' — tall note: shorter than the label suggests'
  }

  return { size: best.size, confidence, fitNote, lengthNote }
}

// ── Unit helpers ────────────────────────────────────────────────────────────

export function cmToFtIn(cm: number): string {
  const totalIn = cm / 2.54
  const ft = Math.floor(totalIn / 12)
  const inches = Math.round(totalIn % 12)
  return `${ft}'${inches}"`
}

export function ftInToCm(ft: number | '', inches: number | ''): number | '' {
  if (ft === '' && inches === '') return ''
  const f = ft      === '' ? 0 : Number(ft)
  const i = inches  === '' ? 0 : Number(inches)
  return Math.round((f * 12 + i) * 2.54)
}

export function inToCm(inches: number | ''): number | '' {
  if (inches === '') return ''
  return Math.round(Number(inches) * 2.54)
}

export function cmToIn(cm: number | ''): string {
  if (cm === '') return ''
  return String(Math.round(Number(cm) / 2.54))
}
