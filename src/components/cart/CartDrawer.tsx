'use client'

import { X, Minus, Plus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { formatPrice, cn } from '@/lib/utils'
import Link from 'next/link'

const FREE_SHIPPING_THRESHOLD = 150

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, total, itemCount } = useCart()

  const shippingProgress = Math.min((total / FREE_SHIPPING_THRESHOLD) * 100, 100)
  const amountToFreeShipping = FREE_SHIPPING_THRESHOLD - total

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 overlay-fade"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 right-0 bottom-0 z-50 w-full max-w-[420px] bg-white flex flex-col shadow-2xl transition-transform duration-350',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        style={{ transitionTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-rule">
          <div className="flex items-center gap-3">
            <ShoppingBag size={18} className="text-ink" />
            <h2 className="text-[15px] font-semibold text-ink">
              Your Cart
            </h2>
            {itemCount > 0 && (
              <span className="text-[12px] font-medium text-ink-3">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 text-ink-3 hover:text-ink hover:bg-sand-100 rounded-lg transition-colors"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Free shipping progress */}
        {total > 0 && (
          <div className="px-6 py-3 bg-sand-50 border-b border-rule">
            {amountToFreeShipping <= 0 ? (
              <p className="text-[12px] text-brand font-semibold">
                🎉 You&apos;ve unlocked free shipping!
              </p>
            ) : (
              <p className="text-[12px] text-ink-2">
                Spend <span className="font-semibold text-ink">{formatPrice(amountToFreeShipping)}</span> more for free shipping
              </p>
            )}
            <div className="mt-2 h-1.5 bg-sand-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all duration-500"
                style={{ width: `${shippingProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center h-full px-8 text-center">
              <div className="w-16 h-16 rounded-full bg-sand-100 flex items-center justify-center mb-4">
                <ShoppingBag size={24} className="text-ink-3" />
              </div>
              <p className="text-[15px] font-semibold text-ink mb-2">Your cart is empty</p>
              <p className="text-[13px] text-ink-3 mb-6 leading-relaxed">
                Looks like you haven&apos;t added anything yet. Explore our collection or let the AI stylist help you.
              </p>
              <button
                onClick={closeCart}
                className="text-[13px] font-semibold text-ink border-b border-ink pb-0.5 hover:opacity-70 transition-opacity"
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-rule">
              {items.map(item => (
                <li key={`${item.productId}-${item.size}`} className="flex gap-4 px-6 py-5">
                  {/* Product image */}
                  <div className={`w-[80px] h-[100px] rounded-lg bg-gradient-to-br ${item.product.gradient} shrink-0`} />

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[13px] font-semibold text-ink leading-snug truncate max-w-[180px]">
                          {item.product.name}
                        </p>
                        <p className="text-[11px] text-ink-3 mt-0.5">
                          Size: {item.size} · {item.colour}
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId, item.size)}
                        className="text-ink-3 hover:text-rose-500 transition-colors p-0.5 shrink-0"
                        aria-label="Remove item"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      {/* Quantity controls */}
                      <div className="flex items-center gap-2 border border-rule-2 rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                          className="w-7 h-7 flex items-center justify-center text-ink-2 hover:text-ink transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-[13px] font-semibold min-w-[16px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                          className="w-7 h-7 flex items-center justify-center text-ink-2 hover:text-ink transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Price */}
                      <p className="text-[14px] font-semibold text-ink">
                        {formatPrice((item.product.salePrice ?? item.product.price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-rule px-6 py-5 space-y-4">
            {/* Order summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-[13px]">
                <span className="text-ink-2">Subtotal</span>
                <span className="font-semibold text-ink">{formatPrice(total)}</span>
              </div>
              <div className="flex justify-between text-[13px]">
                <span className="text-ink-2">Shipping</span>
                <span className={cn('font-medium', total >= FREE_SHIPPING_THRESHOLD ? 'text-brand' : 'text-ink')}>
                  {total >= FREE_SHIPPING_THRESHOLD ? 'Free' : formatPrice(8)}
                </span>
              </div>
              <div className="flex justify-between text-[15px] font-semibold pt-2 border-t border-rule">
                <span>Total</span>
                <span>{formatPrice(total >= FREE_SHIPPING_THRESHOLD ? total : total + 8)}</span>
              </div>
            </div>

            {/* CTA */}
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex items-center justify-center gap-2 w-full bg-ink text-white text-[13px] font-semibold tracking-wide py-4 rounded-xl hover:bg-ink-2 transition-colors group"
            >
              Proceed to Checkout
              <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <button
              onClick={closeCart}
              className="w-full text-[12px] text-ink-3 hover:text-ink transition-colors py-1"
            >
              Continue shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}
