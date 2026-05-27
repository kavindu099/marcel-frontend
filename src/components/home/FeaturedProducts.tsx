import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ProductCard } from '@/components/products/ProductCard'
import { Product } from '@/lib/types'

const BACKEND = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

async function fetchNewArrivals(): Promise<Product[]> {
  try {
    const res = await fetch(`${BACKEND}/products?filter=new&limit=4`, { cache: 'no-store' })
    if (!res.ok) return []
    const data: Record<string, unknown>[] = await res.json()
    return data.slice(0, 4).map(p => ({ ...p, id: String(p._id ?? p.id) } as unknown as Product))
  } catch {
    return []
  }
}

export async function FeaturedProducts() {
  const newArrivals = await fetchNewArrivals()

  if (newArrivals.length === 0) return null

  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20 lg:pb-28">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-2">
            Just landed
          </p>
          <h2 className="font-display text-[clamp(28px,4vw,44px)] font-medium leading-tight">
            New Arrivals
          </h2>
        </div>
        <Link
          href="/products?filter=new"
          className="hidden sm:inline-flex items-center gap-2 text-[12px] font-semibold tracking-wider uppercase text-ink-2 hover:text-ink transition-colors group"
        >
          View all
          <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
        {newArrivals.map((product, i) => (
          <div key={product.id} className="fade-in" style={{ animationDelay: `${i * 80}ms` }}>
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/products?filter=new"
          className="inline-flex items-center gap-2 text-[13px] font-semibold border border-rule-2 px-6 py-3 rounded-lg hover:bg-sand-100 transition-colors"
        >
          View all new arrivals
          <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  )
}
