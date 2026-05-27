'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingBag, Star, Sparkles } from 'lucide-react'
import { Product } from '@/lib/types'
import { formatPrice, cn } from '@/lib/utils'
import { useCart } from '@/context/CartContext'

interface ProductCardProps {
  readonly product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false)
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] ?? product.sizes[0])
  const [showSizes, setShowSizes] = useState(false)
  const [imgError, setImgError] = useState(false)
  const { addItem } = useCart()

  const heroImage = !imgError && product.images?.[0] ? product.images[0] : null
  const displayPrice = product.salePrice ?? product.price

  function handleAddToCart() {
    addItem(product, selectedSize, product.colours[0])
    setShowSizes(false)
  }

  return (
    <article className="group relative">
      {/* Image area */}
      <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-sand-100 mb-3">

        {/* Silent link covers the image below all interactive elements */}
        <Link
          href={`/products/${product.slug}`}
          className="absolute inset-0 z-[1]"
          aria-label={`View ${product.name}`}
          tabIndex={-1}
        />

        {/* Product image or gradient fallback */}
        {heroImage ? (
          <Image
            src={heroImage}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            onError={() => setImgError(true)}
          />
        ) : (
          <>
            <div className={`absolute inset-0 bg-gradient-to-br ${product.gradient} transition-transform duration-500 group-hover:scale-[1.03]`} />
            <div className="absolute inset-0 opacity-30"
              style={{ backgroundImage: 'radial-gradient(ellipse at 25% 20%, rgba(255,255,255,0.7) 0%, transparent 55%)' }}
            />
          </>
        )}

        {/* Badges — z-[2] to sit above silent link */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-[2]">
          {product.isNew && (
            <span className="text-[10px] font-semibold tracking-wider uppercase bg-ink text-white px-2.5 py-1 rounded-full">
              New
            </span>
          )}
          {product.isSale && (
            <span className="text-[10px] font-semibold tracking-wider uppercase bg-rose-500 text-white px-2.5 py-1 rounded-full">
              Sale
            </span>
          )}
          {product.stock <= 5 && product.stock > 0 && (
            <span className="text-[10px] font-semibold tracking-wider uppercase bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              {product.stock} left
            </span>
          )}
        </div>

        {/* Wishlist — z-[2] */}
        <button
          onClick={() => setWishlisted(v => !v)}
          className={cn(
            'absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 z-[2]',
            wishlisted
              ? 'bg-rose-50 text-rose-500'
              : 'bg-white/70 text-ink-3 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-rose-400'
          )}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Quick add overlay — z-[2] */}
        <div className={cn(
          'absolute inset-x-0 bottom-0 p-3 transition-all duration-250 z-[2]',
          showSizes
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0'
        )}>
          {showSizes ? (
            <div className="bg-white rounded-xl p-3 shadow-lg">
              <p className="text-[10px] font-semibold tracking-wider uppercase text-ink-3 mb-2 text-center">
                Select size
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center mb-2.5">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      'min-w-[34px] h-[34px] text-[11px] font-semibold rounded-lg border transition-all duration-150 px-2',
                      selectedSize === size
                        ? 'bg-ink text-white border-ink'
                        : 'border-rule-2 text-ink-2 hover:border-ink hover:text-ink'
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <button
                onClick={handleAddToCart}
                className="w-full py-2.5 bg-ink text-white text-[12px] font-semibold tracking-wide rounded-lg flex items-center justify-center gap-2 hover:bg-ink-2 transition-colors"
              >
                <ShoppingBag size={13} />
                Add to Cart
              </button>
              <button
                onClick={() => setShowSizes(false)}
                className="w-full mt-1.5 py-1.5 text-[11px] text-ink-3 hover:text-ink transition-colors"
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => setShowSizes(true)}
                className="w-full py-2.5 bg-white/95 backdrop-blur-sm text-ink text-[12px] font-semibold tracking-wide rounded-xl flex items-center justify-center gap-2 hover:bg-white shadow-md transition-colors"
              >
                <ShoppingBag size={13} />
                Quick Add
              </button>
              {['Tops', 'Bottoms', 'Dresses', 'Outerwear'].includes(product.category) && (
                <Link
                  href={`/tryon?product=${product.slug}`}
                  className="w-full py-2.5 bg-ink/85 backdrop-blur-sm text-white text-[12px] font-semibold tracking-wide rounded-xl flex items-center justify-center gap-2 hover:bg-ink shadow-md transition-colors"
                >
                  <Sparkles size={13} />
                  Try On
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Product info */}
      <div className="px-0.5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <Link
            href={`/products/${product.slug}`}
            className="text-[13px] font-semibold text-ink leading-snug hover:underline underline-offset-2"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-1 shrink-0 mt-0.5">
            <Star size={10} className="text-amber-400 fill-amber-400" />
            <span className="text-[11px] text-ink-3">{product.rating}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mb-1.5">
          {product.colours.slice(0, 4).map(colour => (
            <span key={colour} className="text-[10px] text-ink-3" title={colour}>
              {colour}
            </span>
          ))}
          {product.colours.length > 4 && (
            <span className="text-[10px] text-ink-3">+{product.colours.length - 4}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className={cn('text-[14px] font-semibold', product.isSale ? 'text-rose-600' : 'text-ink')}>
            {formatPrice(displayPrice)}
          </span>
          {product.salePrice && (
            <span className="text-[12px] text-ink-3 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
