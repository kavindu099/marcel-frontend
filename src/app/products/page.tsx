import { ProductCard } from '@/components/products/ProductCard'
import { CATEGORIES } from '@/lib/mockData'
import { Product } from '@/lib/types'
import { Filter, SlidersHorizontal } from 'lucide-react'

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const COLOURS = ['Black', 'White', 'Navy', 'Ivory', 'Dusty Rose', 'Sage', 'Camel']
const SORT_OPTIONS = ['Featured', 'Newest', 'Price: Low to High', 'Price: High to Low', 'Best Rated']
const BACKEND = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api'

interface SearchFilters {
  readonly category?: string
  readonly colour?: string
  readonly size?: string
  readonly filter?: string
  readonly sort?: string
  readonly minPrice?: string
  readonly maxPrice?: string
}

interface PageProps {
  readonly searchParams: Promise<SearchFilters>
}

async function fetchProducts(filters: Awaited<PageProps['searchParams']>): Promise<Product[]> {
  const params = new URLSearchParams()
  if (filters.category) params.set('category', filters.category)
  if (filters.colour)   params.set('colour', filters.colour)
  if (filters.size)     params.set('size', filters.size)
  if (filters.filter)   params.set('filter', filters.filter)
  if (filters.minPrice) params.set('minPrice', filters.minPrice)
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)

  try {
    const res = await fetch(`${BACKEND}/products?${params}`, { cache: 'no-store' })
    if (!res.ok) return []
    const data: Record<string, unknown>[] = await res.json()
    return data.map(p => ({ ...p, id: String(p._id ?? p.id) } as unknown as Product))
  } catch {
    return []
  }
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const filters = await searchParams
  const products = await fetchProducts(filters)

  function resolvePageTitle() {
    if (filters.filter === 'new') return 'New Arrivals'
    if (filters.filter === 'sale') return 'Sale'
    if (filters.category) return CATEGORIES.find(c => c.slug === filters.category)?.name ?? 'All Products'
    return 'All Products'
  }
  const pageTitle = resolvePageTitle()

  return (
    <div className="min-h-screen bg-sand-50 pt-16 lg:pt-[72px]">
      {/* Page header */}
      <div className="border-b border-rule bg-white">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8 lg:py-10">
          <h1 className="font-display text-[clamp(28px,4vw,48px)] font-medium">{pageTitle}</h1>
          <p className="text-[13px] text-ink-3 mt-1">{products.length} items</p>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-8">
        <div className="flex gap-8">

          {/* Sidebar filters */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-24 space-y-8">

              {/* Categories */}
              <div>
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-3">Category</p>
                <ul className="space-y-1">
                  <li>
                    <a href="/products" className="block text-[13px] py-1.5 text-ink-2 hover:text-ink transition-colors font-medium">
                      All
                    </a>
                  </li>
                  {CATEGORIES.map(cat => (
                    <li key={cat.slug}>
                      <a
                        href={`/products?category=${cat.slug}`}
                        className={`flex items-center justify-between text-[13px] py-1.5 transition-colors group ${
                          filters.category === cat.slug ? 'text-ink font-semibold' : 'text-ink-2 hover:text-ink'
                        }`}
                      >
                        {cat.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Size */}
              <div>
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-3">Size</p>
                <div className="flex flex-wrap gap-1.5">
                  {SIZES.map(size => (
                    <a
                      key={size}
                      href={'/products?size=' + size + (filters.category ? '&category=' + filters.category : '')}
                      className={`min-w-[38px] h-[38px] flex items-center justify-center text-[12px] font-semibold border rounded-lg px-2 transition-all ${
                        filters.size === size ? 'bg-ink text-white border-ink' : 'border-rule-2 text-ink-2 hover:border-ink hover:text-ink'
                      }`}
                    >
                      {size}
                    </a>
                  ))}
                </div>
              </div>

              {/* Colour */}
              <div>
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-3">Colour</p>
                <div className="flex flex-wrap gap-2">
                  {COLOURS.map(colour => (
                    <a
                      key={colour}
                      href={'/products?colour=' + colour + (filters.category ? '&category=' + filters.category : '')}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                        filters.colour === colour ? 'bg-ink text-white border-ink' : 'border-rule-2 text-ink-2 hover:border-ink-3'
                      }`}
                    >
                      {colour}
                    </a>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-3">Price</p>
                <div className="space-y-1.5">
                  {[
                    { label: 'Under $50',     href: '/products?maxPrice=50' },
                    { label: '$50 – $100',    href: '/products?minPrice=50&maxPrice=100' },
                    { label: '$100 – $200',   href: '/products?minPrice=100&maxPrice=200' },
                    { label: 'Over $200',     href: '/products?minPrice=200' },
                  ].map(opt => (
                    <a key={opt.label} href={opt.href} className="block text-[13px] text-ink-2 hover:text-ink py-1 transition-colors">
                      {opt.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Main grid */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-rule">
              <div className="flex items-center gap-2 lg:hidden">
                <button className="flex items-center gap-1.5 text-[12px] font-semibold border border-rule-2 px-3 py-2 rounded-lg hover:bg-sand-100 transition-colors">
                  <Filter size={13} />
                  Filter
                </button>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <SlidersHorizontal size={13} className="text-ink-3" />
                <select className="text-[12px] text-ink-2 bg-transparent border-none outline-none cursor-pointer font-medium">
                  {SORT_OPTIONS.map(opt => <option key={opt}>{opt}</option>)}
                </select>
              </div>
            </div>

            {/* Product grid */}
            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-[18px] font-display font-medium mb-2">No results found</p>
                <p className="text-[13px] text-ink-3 mb-6">Try adjusting your filters or browse all products</p>
                <a href="/products" className="text-[13px] font-semibold border-b border-ink pb-0.5 hover:opacity-70 transition-opacity">
                  Clear filters
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10">
                {products.map((product, i) => (
                  <div key={product.id} className="fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
