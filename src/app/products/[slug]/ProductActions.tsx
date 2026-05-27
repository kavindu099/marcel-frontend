'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ShoppingBag, Sparkles, Check } from 'lucide-react'
import { Product } from '@/lib/types'
import { useCart } from '@/context/CartContext'
import { formatPrice, cn } from '@/lib/utils'

const WEARABLE = new Set(['Tops', 'Bottoms', 'Dresses', 'Outerwear'])

export function ProductActions({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] ?? product.sizes[0])
  const [selectedColour, setSelectedColour] = useState(product.colours[0])
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(product, selectedSize, selectedColour)
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  return (
    <div className="space-y-6">
      {/* Colour */}
      <div>
        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3 mb-2.5">
          Colour — <span className="normal-case font-normal tracking-normal text-ink">{selectedColour}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {product.colours.map(c => (
            <button
              key={c}
              onClick={() => setSelectedColour(c)}
              className={cn(
                'text-[12px] px-3.5 py-1.5 rounded-full border transition-all',
                selectedColour === c
                  ? 'bg-ink text-white border-ink'
                  : 'border-rule-2 text-ink-2 hover:border-ink-3 hover:text-ink'
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Size */}
      <div>
        <p className="text-[11px] font-semibold tracking-[0.12em] uppercase text-ink-3 mb-2.5">Size</p>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map(s => (
            <button
              key={s}
              onClick={() => setSelectedSize(s)}
              className={cn(
                'min-w-[44px] h-11 text-[12px] font-semibold rounded-xl border transition-all px-3',
                selectedSize === s
                  ? 'bg-ink text-white border-ink'
                  : 'border-rule-2 text-ink-2 hover:border-ink hover:text-ink'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div className="flex items-baseline gap-3">
        <span className={cn('text-[28px] font-semibold', product.isSale ? 'text-rose-600' : 'text-ink')}>
          {formatPrice(product.salePrice ?? product.price)}
        </span>
        {product.salePrice && (
          <span className="text-[18px] text-ink-3 line-through">{formatPrice(product.price)}</span>
        )}
        {product.isSale && product.salePrice && (
          <span className="text-[12px] font-semibold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full">
            {Math.round((1 - product.salePrice / product.price) * 100)}% off
          </span>
        )}
      </div>

      {/* CTAs */}
      <div className="flex gap-3">
        <button
          onClick={handleAdd}
          className={cn(
            'flex-1 h-12 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-200',
            added
              ? 'bg-brand text-white'
              : 'bg-ink text-white hover:bg-ink-2'
          )}
        >
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {added ? 'Added to Cart' : 'Add to Cart'}
        </button>

        {WEARABLE.has(product.category) && (
          <Link
            href={`/tryon?product=${product.slug}`}
            className="h-12 px-5 rounded-xl border border-ink text-[13px] font-semibold flex items-center gap-2 text-ink hover:bg-ink hover:text-white transition-all duration-200"
          >
            <Sparkles size={15} />
            Try On
          </Link>
        )}
      </div>

      {product.stock <= 5 && product.stock > 0 && (
        <p className="text-[12px] text-amber-700 bg-amber-50 px-3 py-2 rounded-lg">
          Only {product.stock} left in stock
        </p>
      )}
    </div>
  )
}
