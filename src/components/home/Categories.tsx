import Link from 'next/link'
import { CATEGORIES } from '@/lib/mockData'

export function Categories() {
  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20 lg:py-28">

      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-2">
            Browse by category
          </p>
          <h2 className="font-display text-[clamp(28px,4vw,44px)] font-medium leading-tight">
            Shop the Edit
          </h2>
        </div>
        <Link
          href="/products"
          className="hidden sm:inline-flex items-center gap-2 text-[12px] font-semibold tracking-wider uppercase text-ink-2 hover:text-ink border-b border-rule-2 hover:border-ink pb-0.5 transition-all duration-150"
        >
          View all
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
        {CATEGORIES.map((cat, i) => (
          <Link
            key={cat.slug}
            href={`/products?category=${cat.slug}`}
            className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100 block"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            {/* Gradient placeholder */}
            <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} transition-transform duration-500 group-hover:scale-105`} />

            {/* Pattern overlay */}
            <div className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6) 0%, transparent 50%)`,
              }}
            />

            {/* Text */}
            <div className="absolute inset-0 flex flex-col justify-end p-4 bg-gradient-to-t from-black/20 via-transparent to-transparent">
              <p className="text-[13px] font-semibold text-ink">{cat.name}</p>
              <p className="text-[11px] text-ink-2 mt-0.5">{cat.count} pieces</p>
            </div>

            {/* Hover arrow */}
            <div className="absolute top-3 right-3 w-7 h-7 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M1 9L9 1M9 1H3M9 1V7" stroke="#111110" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
