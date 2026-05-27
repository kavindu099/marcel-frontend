import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Star } from 'lucide-react'
import { Product } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ProductActions } from './ProductActions'

const BACKEND = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

interface PageProps {
  params: Promise<{ slug: string }>
}

async function fetchProduct(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${BACKEND}/products/slug/${slug}`, { cache: 'no-store' })
    if (!res.ok) return null
    const raw = await res.json()
    return { ...raw, id: String(raw._id ?? raw.id) } as Product
  } catch {
    return null
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const product = await fetchProduct(slug)
  if (!product) notFound()

  const images = product.images?.length ? product.images : []

  return (
    <div className="min-h-screen bg-sand-50 pt-16 lg:pt-[72px]">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 py-8 lg:py-12">

        {/* Back link */}
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-[12px] text-ink-3 hover:text-ink transition-colors mb-8"
        >
          <ArrowLeft size={14} />
          Back to products
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* Images */}
          <div className="space-y-3">
            {/* Main image */}
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-sand-100">
              {images[0] ? (
                <Image
                  src={images[0]}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className={`absolute inset-0 bg-gradient-to-br ${product.gradient}`} />
              )}

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.isNew && (
                  <span className="text-[10px] font-semibold tracking-wider uppercase bg-ink text-white px-3 py-1.5 rounded-full">
                    New
                  </span>
                )}
                {product.isSale && (
                  <span className="text-[10px] font-semibold tracking-wider uppercase bg-rose-500 text-white px-3 py-1.5 rounded-full">
                    Sale
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.slice(1).map((src, i) => (
                  <div key={i} className="relative w-20 h-24 shrink-0 rounded-xl overflow-hidden bg-sand-100">
                    <Image
                      src={src}
                      alt={`${product.name} ${i + 2}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="lg:py-4 space-y-5">
            {/* Category + Rating */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3">
                {product.category}
              </span>
              {product.rating && (
                <div className="flex items-center gap-1.5">
                  <Star size={13} className="text-amber-400 fill-amber-400" />
                  <span className="text-[13px] font-semibold text-ink">{product.rating}</span>
                  {product.reviewCount && (
                    <span className="text-[12px] text-ink-3">({product.reviewCount} reviews)</span>
                  )}
                </div>
              )}
            </div>

            {/* Name */}
            <h1 className="font-display text-[clamp(24px,3.5vw,36px)] font-medium leading-tight text-ink">
              {product.name}
            </h1>

            {/* Description */}
            <p className="text-[14px] text-ink-2 leading-relaxed">{product.description}</p>

            {/* Occasion tags */}
            {product.occasion?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.occasion.map(o => (
                  <span key={o} className={cn(
                    'text-[11px] px-2.5 py-1 rounded-full border border-rule-2 text-ink-3 capitalize'
                  )}>
                    {o}
                  </span>
                ))}
              </div>
            )}

            <div className="border-t border-rule pt-5">
              <ProductActions product={product} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
