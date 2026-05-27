'use client'

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import {
  Upload, Loader2, RefreshCw, ShoppingBag, Sparkles, Download,
  CheckCircle, Info, ChevronDown, ChevronUp, Ruler, Camera,
  XCircle, AlertCircle,
} from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { Product } from '@/lib/types'
import { formatPrice, cn } from '@/lib/utils'
import {
  recommendSize, ftInToCm, inToCm, cmToFtIn, cmToIn,
  type Measurements,
} from '@/lib/sizing'

const BACKEND      = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'
const WEARABLE     = new Set(["Women's Tops", 'Unisex Tops', "Men's Tops", 'Bottoms', 'Dresses', 'Outerwear'])
const CATEGORY_TABS = ['All', 'Tops', 'Bottoms', 'Dresses', 'Outerwear'] as const

const STATUS_LABEL: Record<string, string> = {
  starting:   'Warming up...',
  processing: 'Generating your look...',
  completed:  'Done!',
}

const PHOTO_TIPS = [
  'Full body visible — head to feet in frame',
  'Face the camera directly — no side angles',
  'Plain or neutral background works best',
  'Even natural lighting, avoid harsh shadows',
  'Arms slightly away from your sides',
  'Wear fitted base clothing for cleaner results',
]

const CATEGORY_TIPS: Record<string, string> = {
  Tops:      'Wear fitted bottoms (jeans or leggings) and tuck in any loose undershirt.',
  Bottoms:   'Wear a fitted top so the waistline is clearly visible.',
  Dresses:   'Minimal base clothing gives the cleanest result.',
  Outerwear: 'Wear fitted clothing underneath for best layering.',
}

const MIN_W = 300
const MIN_H = 400

function scaleDimensions(w: number, h: number, max: number) {
  if (w <= max && h <= max) return { width: w, height: h }
  if (w > h) return { width: max, height: Math.round((h * max) / w) }
  return { width: Math.round((w * max) / h), height: max }
}

interface CompressResult { base64: string; width: number; height: number }

function compressPersonImage(file: File): Promise<CompressResult> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onerror = reject
    img.onload = () => {
      URL.revokeObjectURL(img.src)
      const { width, height } = scaleDimensions(img.width, img.height, 896)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) { reject(new Error('Canvas unavailable')); return }
      ctx.drawImage(img, 0, 0, width, height)
      resolve({ base64: canvas.toDataURL('image/jpeg', 0.9).split(',')[1], width: img.width, height: img.height })
    }
    img.src = URL.createObjectURL(file)
  })
}

type PhotoState = 'idle' | 'checking' | 'valid' | 'invalid'

// ── Measurements form ────────────────────────────────────────────────────────

interface MeasurementsFormProps {
  readonly measurements: Measurements
  readonly onChange: (m: Measurements) => void
}

function MeasurementsForm({ measurements, onChange }: MeasurementsFormProps) {
  const [useImperial, setUseImperial] = useState(false)
  const [ftVal, setFtVal]   = useState<number | ''>('')
  const [inVal, setInVal]   = useState<number | ''>('')

  function handleHeightFt(ft: number | '') {
    setFtVal(ft)
    const cm = ftInToCm(ft, inVal)
    onChange({ ...measurements, heightCm: cm })
  }
  function handleHeightIn(inches: number | '') {
    setInVal(inches)
    const cm = ftInToCm(ftVal, inches)
    onChange({ ...measurements, heightCm: cm })
  }
  function handleHeightCm(val: string) {
    const n = val === '' ? '' : Math.round(+val)
    onChange({ ...measurements, heightCm: n })
    // sync ft/in fields
    if (n !== '') {
      const totalIn = +n / 2.54
      setFtVal(Math.floor(totalIn / 12))
      setInVal(Math.round(totalIn % 12))
    }
  }
  function handleBodyCm(field: keyof Measurements, val: string) {
    const n = val === '' ? '' : Math.round(+val)
    onChange({ ...measurements, [field]: n })
  }
  function handleBodyIn(field: keyof Measurements, val: string) {
    const n = val === '' ? '' : inToCm(+val)
    onChange({ ...measurements, [field]: n })
  }

  function toggleUnit() {
    if (!useImperial && measurements.heightCm !== '') {
      const h = +measurements.heightCm
      setFtVal(Math.floor(h / 2.54 / 12))
      setInVal(Math.round((h / 2.54) % 12))
    }
    setUseImperial(v => !v)
  }

  const fieldLabel = useImperial ? 'in' : 'cm'

  function bodyDisplayVal(cm: number | ''): string {
    if (cm === '') return ''
    return useImperial ? cmToIn(cm) : String(cm)
  }

  return (
    <div className="space-y-4">
      {/* Unit toggle */}
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3">Measurements</p>
        <div className="flex rounded-lg overflow-hidden border border-rule-2 text-[11px] font-semibold">
          <button
            onClick={() => { if (useImperial) toggleUnit() }}
            className={cn('px-3 py-1.5 transition-colors', !useImperial ? 'bg-ink text-white' : 'text-ink-2 hover:bg-sand-100')}
          >
            cm
          </button>
          <button
            onClick={() => { if (!useImperial) toggleUnit() }}
            className={cn('px-3 py-1.5 transition-colors', useImperial ? 'bg-ink text-white' : 'text-ink-2 hover:bg-sand-100')}
          >
            in
          </button>
        </div>
      </div>

      {/* Height */}
      <div>
        <label className="text-[11px] text-ink-3 mb-1.5 block">
          Height {measurements.heightCm !== '' && !useImperial &&
            <span className="text-ink-3 font-normal">({cmToFtIn(+measurements.heightCm)})</span>}
          {measurements.heightCm !== '' && useImperial &&
            <span className="text-ink-3 font-normal">({measurements.heightCm} cm)</span>}
        </label>
        {useImperial ? (
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="number" min={3} max={7} placeholder="5"
                value={ftVal}
                onChange={e => handleHeightFt(e.target.value === '' ? '' : +e.target.value)}
                className="w-full bg-sand-50 border border-rule text-[13px] text-ink px-3 py-2.5 rounded-xl outline-none focus:border-ink-3 pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-3">ft</span>
            </div>
            <div className="relative flex-1">
              <input
                type="number" min={0} max={11} placeholder="5"
                value={inVal}
                onChange={e => handleHeightIn(e.target.value === '' ? '' : +e.target.value)}
                className="w-full bg-sand-50 border border-rule text-[13px] text-ink px-3 py-2.5 rounded-xl outline-none focus:border-ink-3 pr-8"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-3">in</span>
            </div>
          </div>
        ) : (
          <div className="relative">
            <input
              type="number" min={140} max={210} placeholder="e.g. 165"
              value={measurements.heightCm}
              onChange={e => handleHeightCm(e.target.value)}
              className="w-full bg-sand-50 border border-rule text-[13px] text-ink px-3 py-2.5 rounded-xl outline-none focus:border-ink-3 pr-10"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-3">cm</span>
          </div>
        )}
      </div>

      {/* Chest / Waist / Hip */}
      {(
        [
          { key: 'chestCm',  label: 'Chest',  ph: useImperial ? '35' : '88' },
          { key: 'waistCm',  label: 'Waist',  ph: useImperial ? '27' : '70' },
          { key: 'hipCm',    label: 'Hips',   ph: useImperial ? '38' : '96' },
        ] as const
      ).map(({ key, label, ph }) => (
        <div key={key}>
          <label className="text-[11px] text-ink-3 mb-1.5 block">{label}</label>
          <div className="relative">
            <input
              type="number" min={50} max={180} placeholder={ph}
              value={useImperial ? bodyDisplayVal(measurements[key]) : measurements[key]}
              onChange={e =>
                useImperial
                  ? handleBodyIn(key, e.target.value)
                  : handleBodyCm(key, e.target.value)
              }
              className="w-full bg-sand-50 border border-rule text-[13px] text-ink px-3 py-2.5 rounded-xl outline-none focus:border-ink-3 pr-10"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-3">{fieldLabel}</span>
          </div>
        </div>
      ))}

      <p className="text-[11px] text-ink-3 leading-relaxed">
        Measurements are used to recommend your best size before generating.
      </p>
    </div>
  )
}

// ── Size recommendation card ─────────────────────────────────────────────────

function SizeCard({ product, measurements }: { readonly product: Product; readonly measurements: Measurements }) {
  const rec = useMemo(
    () => recommendSize(measurements, product.sizes, product.sizingChart),
    [measurements, product.sizes, product.sizingChart],
  )

  if (!rec) return null

  const confColour = {
    perfect:  'text-emerald-700 bg-emerald-50 border-emerald-200',
    good:     'text-blue-700 bg-blue-50 border-blue-200',
    estimate: 'text-amber-700 bg-amber-50 border-amber-200',
  }[rec.confidence]

  const confLabel = { perfect: 'Perfect match', good: 'Good fit', estimate: 'Estimated' }[rec.confidence]

  return (
    <div className="bg-white border border-rule rounded-xl p-4 space-y-3">
      <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3">Recommended Size</p>
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-xl bg-ink text-white flex items-center justify-center font-display text-[20px] font-semibold shrink-0">
          {rec.size}
        </div>
        <div>
          <span className={cn('text-[11px] font-semibold px-2 py-0.5 rounded-full border', confColour)}>
            {confLabel}
          </span>
          <p className="text-[12px] text-ink-2 mt-1">{rec.fitNote}</p>
        </div>
      </div>
      {rec.lengthNote && (
        <p className="text-[11px] text-ink-3 leading-relaxed border-t border-rule pt-3">
          {rec.lengthNote}
        </p>
      )}
    </div>
  )
}

// ── Main component ───────────────────────────────────────────────────────────

export function TryOnRoom() {
  const searchParams  = useSearchParams()
  const initialSlug   = searchParams.get('product')
  const { addItem }   = useCart()

  // Measurements
  const [measurements, setMeasurements] = useState<Measurements>({
    heightCm: '', chestCm: '', waistCm: '', hipCm: '',
  })

  // Photo + validation
  const [personBase64, setPersonBase64]   = useState<string | null>(null)
  const [personPreview, setPersonPreview] = useState<string | null>(null)
  const [photoState, setPhotoState]       = useState<PhotoState>('idle')
  const [photoError, setPhotoError]       = useState<string>('')
  const [tipsOpen, setTipsOpen]           = useState(false)

  // Catalogue
  const [products, setProducts]         = useState<Product[]>([])
  const [categoryTab, setCategoryTab]   = useState('All')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  // Generation
  const [isGenerating, setIsGenerating] = useState(false)
  const [statusText, setStatusText]     = useState('')
  const [resultUrl, setResultUrl]       = useState<string | null>(null)
  const [error, setError]               = useState<string | null>(null)
  const [addedToCart, setAddedToCart]   = useState(false)

  const fileInputRef        = useRef<HTMLInputElement>(null)
  const pollRef             = useRef<ReturnType<typeof setInterval> | null>(null)
  const safetyRef           = useRef<ReturnType<typeof setTimeout> | null>(null)
  const selectedProductRef  = useRef<HTMLButtonElement>(null)
  const leftColRef          = useRef<HTMLDivElement>(null)
  const [leftColHeight, setLeftColHeight] = useState<number>(0)

  useEffect(() => () => { stopPolling() }, [])

  // Match center and right column heights to left column
  useEffect(() => {
    const el = leftColRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      setLeftColHeight(entry.contentRect.height)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Auto-scroll the product list to the selected item
  useEffect(() => {
    if (!selectedProduct) return
    const timer = setTimeout(() => {
      selectedProductRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, 150)
    return () => clearTimeout(timer)
  }, [selectedProduct?.id])

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${BACKEND}/products`)
        if (!res.ok) return
        const data: Record<string, unknown>[] = await res.json()
        const mapped = data
          .filter(p => WEARABLE.has(p.category as string))
          .map(p => ({ ...p, id: (p._id as string | undefined) ?? String(p.id) } as unknown as Product))
        setProducts(mapped)
        if (initialSlug) {
          const pre = mapped.find(p => p.slug === initialSlug)
          if (pre) setSelectedProduct(pre)
        }
      } catch { /* ignore */ }
    }
    load()
  }, [initialSlug])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // ── Client-side guards ─────────────────────────────────────────────────
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setPhotoState('invalid')
      setPhotoError('Unsupported file type. Please upload a JPEG, PNG, or WebP image.')
      e.target.value = ''
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setPhotoState('invalid')
      setPhotoError('Image must be under 10 MB. Please choose a smaller file.')
      e.target.value = ''
      return
    }

    try {
      const { base64, width, height } = await compressPersonImage(file)

      if (width < MIN_W || height < MIN_H) {
        setPhotoState('invalid')
        setPhotoError(`Image is too small (${width}×${height}px). Please use a photo at least ${MIN_W}×${MIN_H}px.`)
        e.target.value = ''
        return
      }

      // Show preview immediately, then validate with AI
      setPersonPreview(`data:image/jpeg;base64,${base64}`)
      setPersonBase64(null)          // not ready yet
      setPhotoState('checking')
      setPhotoError('')
      setResultUrl(null)
      setError(null)

      // ── AI validation ──────────────────────────────────────────────────
      const res = await fetch('/api/tryon/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ personImage: base64 }),
      })
      const data = await res.json() as { valid: boolean; reason: string }

      if (data.valid) {
        setPhotoState('valid')
        setPhotoError('')
        setPersonBase64(base64)
      } else {
        setPhotoState('invalid')
        setPhotoError(`Photo rejected: ${data.reason}. Please upload a clear full-body photo of a person.`)
        setPersonBase64(null)
      }
    } catch {
      // Network error — accept the photo anyway (backend will re-validate)
      setPhotoState('valid')
      setPhotoError('')
    }
    e.target.value = ''
  }, [])

  function stopPolling() {
    if (pollRef.current)   { clearInterval(pollRef.current);  pollRef.current  = null }
    if (safetyRef.current) { clearTimeout(safetyRef.current); safetyRef.current = null }
  }

  async function handleGenerate() {
    if (!personBase64 || !selectedProduct || isGenerating) return
    const garmentImageUrl = selectedProduct.images?.[0]
    if (!garmentImageUrl) { setError('This product has no image for try-on.'); return }

    setIsGenerating(true)
    setResultUrl(null)
    setError(null)
    setStatusText('Starting...')

    try {
      const startRes = await fetch('/api/tryon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personImage: personBase64,
          garmentImageUrl,
          productName: selectedProduct.name,
          category:    selectedProduct.category,
        }),
      })

      if (!startRes.ok) {
        const err = await startRes.json() as { message?: string }
        throw new Error(err.message ?? 'Failed to start try-on')
      }

      const { id } = await startRes.json() as { id: string }
      setStatusText('Processing your look...')

      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await fetch(`/api/tryon/status/${id}`)
          const data = await statusRes.json() as { status: string; imageUrl?: string; error?: string }

          if (data.status === 'completed' && data.imageUrl) {
            stopPolling()
            setResultUrl(data.imageUrl)
            setIsGenerating(false)
            setStatusText('')
          } else if (data.status === 'failed' || data.status === 'canceled') {
            stopPolling()
            setError(data.error ?? 'Generation failed. Please try again.')
            setIsGenerating(false)
            setStatusText('')
          } else {
            setStatusText(STATUS_LABEL[data.status] ?? 'Processing...')
          }
        } catch {
          stopPolling()
          setError('Lost connection. Please try again.')
          setIsGenerating(false)
          setStatusText('')
        }
      }, 3000)

      safetyRef.current = setTimeout(() => {
        stopPolling()
        setError('Generation timed out. Please try again.')
        setIsGenerating(false)
        setStatusText('')
      }, 180_000)

    } catch (e) {
      setError((e as Error).message)
      setIsGenerating(false)
      setStatusText('')
    }
  }

  function handleAddToCart() {
    if (!selectedProduct) return
    // Use recommended size if available, else default
    const rec = recommendSize(measurements, selectedProduct.sizes, selectedProduct.sizingChart)
    const size = rec?.size ?? selectedProduct.sizes[1] ?? selectedProduct.sizes[0]
    addItem(selectedProduct, size, selectedProduct.colours[0])
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2500)
  }

  const visibleProducts = categoryTab === 'All'
    ? products
    : products.filter(p => p.category === categoryTab)

  const hasMeasurements = measurements.heightCm !== '' || measurements.chestCm !== '' ||
    measurements.waistCm !== '' || measurements.hipCm !== ''
  const canGenerate = !!personBase64 && !!selectedProduct && !isGenerating

  // Progress indicators
  const steps = [
    { label: 'Measurements', done: hasMeasurements },
    { label: 'Photo',        done: !!personBase64 },
    { label: 'Garment',      done: !!selectedProduct },
  ]

  const statusMessage = (() => {
    if (!personBase64 && !selectedProduct) return 'Complete steps 1–3 to generate your look'
    if (!personBase64) return 'Upload your photo in Step 2'
    if (!selectedProduct) return 'Select a garment in Step 3'
    return 'Ready — click Generate below'
  })()

  return (
    <div className="min-h-screen bg-sand-50 pt-16 lg:pt-[72px]">
      {/* Header */}
      <div className="border-b border-rule bg-white">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 lg:py-5">
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-2">AI Feature</p>
          <h1 className="font-display text-[clamp(28px,4vw,48px)] font-medium">Virtual Fitting Room</h1>
          <p className="text-[14px] text-ink-3 mt-2 max-w-xl">
            Enter your measurements, upload a photo, and see any garment on you — powered by Fashn.ai.
          </p>

          {/* Progress steps */}
          <div className="flex items-center gap-3 mt-3">
            {steps.map((s, i) => (
              <div key={s.label} className="flex items-center gap-2">
                <div className={cn(
                  'w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors',
                  s.done ? 'bg-ink text-white' : 'border-2 border-rule-2 text-ink-3'
                )}>
                  {s.done ? '✓' : i + 1}
                </div>
                <span className={cn('text-[12px] font-medium', s.done ? 'text-ink' : 'text-ink-3')}>
                  {s.label}
                </span>
                {i < steps.length - 1 && (
                  <div className={cn('w-8 h-px', s.done ? 'bg-ink' : 'bg-rule-2')} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:items-stretch">

          {/* ── Col 1: Details (measurements + photo) ── */}
          <div ref={leftColRef} className="space-y-4">

            {/* Measurements card */}
            <div className="bg-white border border-rule rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-5">
                <Ruler size={15} className="text-ink-3" />
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3">Step 1</span>
                <span className="font-semibold text-[15px] text-ink ml-1">Your Measurements</span>
              </div>
              <MeasurementsForm measurements={measurements} onChange={setMeasurements} />
            </div>

            {/* Photo card */}
            <div className="bg-white border border-rule rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <Camera size={15} className="text-ink-3" />
                <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3">Step 2</span>
                <span className="font-semibold text-[15px] text-ink ml-1">Your Photo</span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileSelect}
              />

              {personPreview ? (
                <div className="relative">
                  <div className={cn(
                    'relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100 transition-all',
                    photoState === 'invalid' && 'ring-2 ring-rose-400',
                    photoState === 'valid'   && 'ring-2 ring-emerald-400',
                  )}>
                    <img src={personPreview} alt="Uploaded person" className="w-full h-full object-cover object-top" />

                    {/* Checking overlay */}
                    {photoState === 'checking' && (
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-2">
                        <Loader2 size={24} className="animate-spin text-white" />
                        <p className="text-[12px] font-semibold text-white">Analysing photo…</p>
                      </div>
                    )}

                    {/* Valid badge */}
                    {photoState === 'valid' && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-emerald-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow">
                        <CheckCircle size={12} />
                        Photo accepted
                      </div>
                    )}

                    {/* Invalid badge */}
                    {photoState === 'invalid' && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-rose-500 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow">
                        <XCircle size={12} />
                        Not accepted
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setPersonBase64(null); setPersonPreview(null)
                      setPhotoState('idle'); setPhotoError('')
                      setResultUrl(null)
                    }}
                    className="absolute top-2 right-2 bg-white rounded-full p-1.5 shadow-md text-ink-3 hover:text-ink transition-colors"
                    title="Change photo"
                  >
                    <RefreshCw size={13} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full min-h-[260px] border-2 border-dashed border-rule-2 rounded-xl flex flex-col items-center justify-center gap-3 hover:border-ink-3 hover:bg-sand-50 transition-colors group"
                >
                  <div className="w-14 h-14 bg-sand-100 rounded-full flex items-center justify-center group-hover:bg-sand-200 transition-colors">
                    <Upload size={22} className="text-ink-3" />
                  </div>
                  <div className="text-center px-4">
                    <p className="text-[13px] font-semibold text-ink-2">Upload full-body photo</p>
                    <p className="text-[11px] text-ink-3 mt-1">JPEG · PNG · WebP · max 10 MB</p>
                  </div>
                </button>
              )}

              {/* Validation error message */}
              {photoState === 'invalid' && photoError && (
                <div className="flex items-start gap-2 mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl">
                  <AlertCircle size={14} className="text-rose-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[12px] text-rose-700 font-medium leading-snug">{photoError}</p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] text-rose-600 underline mt-1 hover:text-rose-800"
                    >
                      Upload a different photo
                    </button>
                  </div>
                </div>
              )}

              {/* Collapsible photo tips */}
              <button
                onClick={() => setTipsOpen(v => !v)}
                className="flex items-center justify-between w-full mt-4 text-[12px] font-semibold text-ink-2 hover:text-ink transition-colors"
              >
                <span className="flex items-center gap-1.5">
                  <Info size={13} />
                  Photo tips for best results
                </span>
                {tipsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>

              {tipsOpen && (
                <ul className="mt-3 space-y-1.5">
                  {PHOTO_TIPS.map(tip => (
                    <li key={tip} className="flex items-start gap-2 text-[11px] text-ink-3">
                      <span className="w-1 h-1 rounded-full bg-ink-3 mt-1.5 shrink-0" />
                      {tip}
                    </li>
                  ))}
                  {selectedProduct && CATEGORY_TIPS[selectedProduct.category] && (
                    <li className="flex items-start gap-2 text-[11px] text-ink-2 font-medium mt-2 pt-2 border-t border-rule">
                      <span className="w-1 h-1 rounded-full bg-ink mt-1.5 shrink-0" />
                      {CATEGORY_TIPS[selectedProduct.category]}
                    </li>
                  )}
                </ul>
              )}
            </div>
          </div>

          {/* ── Col 2: Garment selector ── */}
          <div className="bg-white border border-rule rounded-2xl p-6 flex flex-col" style={leftColHeight ? { height: leftColHeight } : undefined}>
            <div className="mb-4">
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3">Step 3</span>
              <h2 className="font-semibold text-[16px] text-ink mt-0.5">Select Garment</h2>
            </div>

            <div className="flex gap-1.5 flex-wrap mb-4">
              {CATEGORY_TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setCategoryTab(tab)}
                  className={cn(
                    'text-[11px] font-semibold px-3 py-1.5 rounded-full border transition-all',
                    categoryTab === tab
                      ? 'bg-ink text-white border-ink'
                      : 'border-rule-2 text-ink-2 hover:border-ink-3 hover:text-ink'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            {products.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 size={20} className="animate-spin text-ink-3" />
              </div>
            ) : (
              <div className="flex flex-col gap-2 overflow-y-auto flex-1 min-h-0 pr-1">
                {visibleProducts.map(product => {
                  const rec = hasMeasurements
                    ? recommendSize(measurements, product.sizes, product.sizingChart)
                    : null

                  return (
                    <button
                      key={product.id}
                      ref={selectedProduct?.id === product.id ? selectedProductRef : null}
                      onClick={() => { setSelectedProduct(product); setResultUrl(null); setError(null) }}
                      className={cn(
                        'flex items-center gap-3 p-2.5 rounded-xl border-2 text-left transition-all',
                        selectedProduct?.id === product.id
                          ? 'border-ink bg-sand-50 shadow-sm'
                          : 'border-rule hover:border-ink-3 hover:bg-sand-50'
                      )}
                    >
                      <div className="w-[72px] h-[90px] rounded-lg overflow-hidden shrink-0 bg-sand-100">
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br ${product.gradient}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-ink leading-snug">{product.name}</p>
                        <p className="text-[11px] text-ink-3 mt-0.5">{product.category}</p>
                        <p className="text-[13px] font-bold text-ink mt-1">{formatPrice(product.salePrice ?? product.price)}</p>
                        {rec && (
                          <span className="inline-block mt-1.5 text-[10px] font-semibold bg-ink text-white px-2 py-0.5 rounded-full">
                            Size {rec.size}
                          </span>
                        )}
                      </div>
                      {selectedProduct?.id === product.id && (
                        <CheckCircle size={18} className="text-ink shrink-0" />
                      )}
                    </button>
                  )
                })}
                {visibleProducts.length === 0 && (
                  <p className="py-10 text-center text-[13px] text-ink-3">No items in this category</p>
                )}
              </div>
            )}
          </div>

          {/* ── Col 3: Result + size rec ── */}
          <div className="bg-white border border-rule rounded-2xl p-6 flex flex-col gap-5" style={leftColHeight ? { height: leftColHeight } : undefined}>
            <div>
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3">Step 4</span>
              <h2 className="font-semibold text-[16px] text-ink mt-0.5">Your Look</h2>
            </div>

            {/* Size recommendation */}
            {selectedProduct && hasMeasurements && (
              <SizeCard product={selectedProduct} measurements={measurements} />
            )}

            {/* No measurements nudge */}
            {selectedProduct && !hasMeasurements && (
              <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <Info size={14} className="text-amber-600 mt-0.5 shrink-0" />
                <p className="text-[12px] text-amber-800 leading-relaxed">
                  Add your measurements in Step 1 to get a size recommendation before generating.
                </p>
              </div>
            )}

            {/* Result or placeholder */}
            {resultUrl ? (
              <div className="flex flex-col gap-4 flex-1">
                <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100">
                  <img src={resultUrl} alt="Try-on result" className="w-full h-full object-cover" />
                </div>

                {selectedProduct && (
                  <div className="flex items-center gap-2 p-3 bg-sand-50 rounded-xl border border-rule">
                    {selectedProduct.images?.[0] && (
                      <img src={selectedProduct.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-semibold text-ink truncate">{selectedProduct.name}</p>
                      <p className="text-[11px] text-ink-3">
                        {formatPrice(selectedProduct.salePrice ?? selectedProduct.price)}
                        {hasMeasurements && (() => {
                          const r = recommendSize(measurements, selectedProduct.sizes, selectedProduct.sizingChart)
                          return r ? ` · Recommended: ${r.size}` : ''
                        })()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <a
                    href={resultUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border border-rule text-[12px] font-semibold text-ink rounded-xl hover:bg-sand-50 transition-colors"
                  >
                    <Download size={13} />
                    Save
                  </a>
                  <button
                    onClick={handleAddToCart}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] font-semibold rounded-xl transition-all',
                      addedToCart ? 'bg-brand text-white' : 'bg-ink text-white hover:bg-ink-2'
                    )}
                  >
                    <ShoppingBag size={13} />
                    {addedToCart ? 'Added!' : 'Add to Cart'}
                  </button>
                </div>

                <button
                  onClick={() => { setResultUrl(null); setError(null) }}
                  className="text-[12px] text-ink-3 hover:text-ink transition-colors text-center"
                >
                  Try a different item
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-3 border-2 border-dashed border-rule rounded-xl min-h-[260px]">
                {isGenerating ? (
                  <>
                    <Loader2 size={32} className="animate-spin text-ink-3" />
                    <div className="text-center">
                      <p className="text-[14px] font-medium text-ink-2">{statusText}</p>
                      <p className="text-[11px] text-ink-3 mt-1">Usually takes 15–30 seconds</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-14 h-14 bg-sand-100 rounded-full flex items-center justify-center">
                      <Sparkles size={22} className="text-ink-3" />
                    </div>
                    <p className="text-[13px] text-ink-2 text-center px-6">
                      {statusMessage}
                    </p>
                  </>
                )}
              </div>
            )}

            {error && (
              <p className="text-[12px] text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5">
                {error}
              </p>
            )}
          </div>
        </div>

        {/* Generate button */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            onClick={handleGenerate}
            disabled={!canGenerate}
            className="px-12 py-4 bg-ink text-white font-semibold text-[14px] tracking-widest uppercase rounded-xl flex items-center gap-3 hover:bg-ink-2 transition-colors disabled:opacity-35 disabled:cursor-not-allowed shadow-sm"
          >
            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {isGenerating ? (statusText || 'Generating...') : 'Generate Try-On'}
          </button>
          <p className="text-[11px] text-ink-3">
            Powered by Fashn.ai · Uses your actual garment image · Quality mode
          </p>
        </div>
      </div>
    </div>
  )
}
