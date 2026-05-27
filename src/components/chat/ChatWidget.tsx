'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Send, Sparkles, ShoppingBag, RotateCcw, Camera, XCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { useChat } from '@/context/ChatContext'
import { useCart } from '@/context/CartContext'
import { Product, ImageAttachment } from '@/lib/types'
import { formatPrice, cn } from '@/lib/utils'

const WEARABLE = new Set(['Tops', 'Bottoms', 'Dresses', 'Outerwear'])

const QUICK_PROMPTS = [
  'Blue dress for a wedding',
  'Smart casual office outfit',
  'Gift ideas under $100',
  "What's on sale?",
]

const IMAGE_PROMPTS = [
  'Analyse my style',
  'What suits me for a wedding?',
  'Recommend outfits for my colouring',
  'What should I wear to a party?',
]

function compressImage(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const MAX = 1024
      let { width, height } = img
      if (width > MAX || height > MAX) {
        if (width > height) { height = Math.round((height * MAX) / width); width = MAX }
        else { width = Math.round((width * MAX) / height); height = MAX }
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
      const preview = canvas.toDataURL('image/jpeg', 0.82)
      resolve({ base64: preview.split(',')[1], mediaType: 'image/jpeg', preview })
    }
    img.onerror = reject
    img.src = url
  })
}

function ChatFeaturedCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(product, product.sizes[1] ?? product.sizes[0], product.colours[0])
    setAdded(true)
    setTimeout(() => setAdded(false), 2200)
  }

  return (
    <div className="bg-white border border-rule rounded-xl overflow-hidden w-full shadow-sm">
      <div className="flex gap-3 p-3">
        <Link href={`/products/${product.slug}`} className="w-20 shrink-0 rounded-xl overflow-hidden" style={{ height: 100 }}>
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
          ) : (
            <div className={`w-full h-full bg-gradient-to-br ${product.gradient}`} />
          )}
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <Link href={`/products/${product.slug}`} className="text-[13px] font-semibold text-ink leading-snug hover:underline underline-offset-2 line-clamp-2">
              {product.name}
            </Link>
            {product.isSale && (
              <span className="text-[9px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-full shrink-0">Sale</span>
            )}
          </div>
          <p className="text-[11px] text-ink-3 mt-0.5">{product.category}</p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={cn('text-[14px] font-bold', product.isSale ? 'text-rose-600' : 'text-ink')}>
              {formatPrice(product.salePrice ?? product.price)}
            </span>
            {product.salePrice && (
              <span className="text-[11px] text-ink-3 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
          <div className="flex gap-1.5 mt-2">
            <button
              onClick={handleAdd}
              className={cn(
                'flex-1 text-[10px] font-semibold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all duration-200',
                added ? 'bg-brand text-white' : 'bg-ink text-white hover:bg-ink-2'
              )}
            >
              <ShoppingBag size={10} />
              {added ? 'Added!' : 'Add to Cart'}
            </button>
            {WEARABLE.has(product.category) && (
              <Link
                href={`/tryon?product=${product.slug}`}
                className="px-2.5 py-1.5 rounded-lg border border-ink text-ink text-[10px] font-semibold flex items-center gap-1 hover:bg-ink hover:text-white transition-all duration-200"
              >
                <Sparkles size={10} />
                Try On
              </Link>
            )}
            <Link
              href={`/products/${product.slug}`}
              className="px-2.5 py-1.5 rounded-lg border border-rule-2 text-ink-3 text-[10px] font-semibold flex items-center gap-1 hover:border-ink hover:text-ink transition-all duration-200"
            >
              <ExternalLink size={10} />
              View
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function ChatProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  function handleAdd() {
    addItem(product, product.sizes[1] ?? product.sizes[0], product.colours[0])
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="flex flex-col gap-2 bg-sand-50 border border-rule rounded-xl p-2.5 min-w-[140px] max-w-[155px] shrink-0">
      <Link href={`/products/${product.slug}`} className="w-full rounded-lg overflow-hidden" style={{ height: 80 }}>
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${product.gradient}`} />
        )}
      </Link>
      <div className="min-w-0">
        <Link href={`/products/${product.slug}`} className="text-[11px] font-semibold text-ink leading-snug line-clamp-2 hover:underline underline-offset-2">
          {product.name}
        </Link>
        <p className="text-[11px] font-bold text-ink mt-0.5">{formatPrice(product.salePrice ?? product.price)}</p>
      </div>
      <button
        onClick={handleAdd}
        className={cn(
          'w-full text-[10px] font-semibold py-1.5 rounded-lg flex items-center justify-center gap-1 transition-all duration-200',
          added ? 'bg-brand text-white' : 'bg-ink text-white hover:bg-ink-2'
        )}
      >
        <ShoppingBag size={10} />
        {added ? 'Added!' : 'Add to Cart'}
      </button>
    </div>
  )
}

export function ChatWidget() {
  const { messages, isOpen, isLoading, openChat, closeChat, sendMessage, clearMessages } = useChat()
  const [input, setInput] = useState('')
  const [pendingImage, setPendingImage] = useState<ImageAttachment | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 300)
  }, [isOpen])

  const handleImageSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be under 10 MB')
      return
    }
    try {
      const attachment = await compressImage(file)
      setPendingImage(attachment)
    } catch {
      alert('Could not load image. Please try a different file.')
    }
    e.target.value = ''
  }, [])

  async function handleSend() {
    const text = input.trim()
    if ((!text && !pendingImage) || isLoading) return
    const img = pendingImage
    setInput('')
    setPendingImage(null)
    await sendMessage(text, img ?? undefined)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const activePrompts = pendingImage ? IMAGE_PROMPTS : QUICK_PROMPTS

  return (
    <>
      {isOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-50 lg:hidden overlay-fade" onClick={closeChat} />

          <div className={cn(
            'fixed z-50 bg-white shadow-2xl flex flex-col overflow-hidden',
            'bottom-4 right-4 w-[calc(100vw-32px)] max-w-[400px]',
            'lg:w-[390px] lg:bottom-24 lg:right-6',
            'rounded-2xl border border-rule slide-in-up',
            'h-[600px] max-h-[85dvh]',
          )}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 bg-ink text-white border-b border-white/10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-[15px]">
                  🛍️
                </div>
                <div>
                  <p className="text-[13px] font-semibold">AURA Stylist</p>
                  <p className="text-[10px] text-brand-mid flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-mid inline-block" />
                    Online — ready to help
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={clearMessages} className="p-2 text-white/40 hover:text-white/80 transition-colors rounded-lg" title="Clear chat">
                  <RotateCcw size={14} />
                </button>
                <button onClick={closeChat} className="p-2 text-white/40 hover:text-white/80 transition-colors rounded-lg" aria-label="Close chat">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-sand-50">
              {messages.map(msg => (
                <div key={msg.id} className={cn('flex flex-col gap-2', msg.role === 'user' ? 'items-end' : 'items-start')}>
                  {/* Uploaded image (user messages) */}
                  {msg.image && (
                    <img
                      src={msg.image}
                      alt="Uploaded photo"
                      className="rounded-xl max-w-[220px] max-h-[200px] object-cover border border-rule shadow-sm"
                    />
                  )}
                  {/* Text bubble */}
                  {msg.content && (
                    <div className={cn(
                      'max-w-[82%] px-4 py-3 text-[13px] leading-relaxed rounded-2xl',
                      msg.role === 'user'
                        ? 'bg-ink text-white rounded-tr-sm'
                        : 'bg-white border border-rule text-ink rounded-tl-sm shadow-sm'
                    )}>
                      {msg.content}
                    </div>
                  )}
                  {/* Product cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="w-full space-y-2.5">
                      {/* Primary recommendation */}
                      <ChatFeaturedCard product={msg.products[0]} />

                      {/* Secondary recommendations */}
                      {msg.products.length > 1 && (
                        <>
                          <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-ink-3 px-0.5">
                            You might also try
                          </p>
                          <div className="flex gap-2 overflow-x-auto pb-1 scroll-smooth">
                            {msg.products.slice(1).map(product => (
                              <ChatProductCard key={product.slug} product={product} />
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-start">
                  <div className="bg-white border border-rule rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map(i => (
                        <span key={i} className="w-1.5 h-1.5 bg-ink-3 rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            {messages.length === 1 && (
              <div className="px-4 py-3 bg-white border-t border-rule shrink-0">
                <p className="text-[10px] font-semibold tracking-wider uppercase text-ink-3 mb-2">
                  {pendingImage ? 'Style analysis prompts' : 'Try asking'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activePrompts.map(prompt => (
                    <button
                      key={prompt}
                      onClick={() => sendMessage(prompt, pendingImage ?? undefined)}
                      className="text-[11px] font-medium text-ink-2 bg-sand-100 hover:bg-sand-200 border border-rule px-3 py-1.5 rounded-full transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Image preview */}
            {pendingImage && (
              <div className="px-4 pt-3 bg-white border-t border-rule shrink-0">
                <div className="relative inline-block">
                  <img src={pendingImage.preview} alt="Pending upload" className="h-16 w-16 rounded-lg object-cover border border-rule" />
                  <button
                    onClick={() => setPendingImage(null)}
                    className="absolute -top-1.5 -right-1.5 bg-white rounded-full text-ink-2 hover:text-ink shadow-sm"
                    aria-label="Remove image"
                  >
                    <XCircle size={16} />
                  </button>
                </div>
                <p className="text-[10px] text-ink-3 mt-1.5 mb-2">Photo attached — type a message or pick a prompt above</p>
              </div>
            )}

            {/* Input */}
            <div className="flex items-center gap-2 px-4 py-3.5 border-t border-rule bg-white shrink-0">
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageSelect}
              />

              {/* Camera button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center transition-colors shrink-0 disabled:opacity-30',
                  pendingImage
                    ? 'bg-brand text-white'
                    : 'bg-sand-100 text-ink-2 hover:bg-sand-200 hover:text-ink'
                )}
                aria-label="Upload photo for style analysis"
                title="Upload a photo for AI style analysis"
              >
                <Camera size={16} />
              </button>

              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={pendingImage ? 'Ask about your style…' : 'Describe what you\'re looking for…'}
                disabled={isLoading}
                className="flex-1 bg-sand-50 border border-rule text-[13px] text-ink placeholder:text-ink-3 px-4 py-2.5 rounded-xl outline-none focus:border-ink-3 transition-colors disabled:opacity-50"
              />
              <button
                onClick={handleSend}
                disabled={(!input.trim() && !pendingImage) || isLoading}
                className="w-9 h-9 bg-ink text-white rounded-xl flex items-center justify-center hover:bg-ink-2 transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={openChat}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-ink text-white rounded-full shadow-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-150 group"
          aria-label="Open AI stylist"
        >
          <Sparkles size={20} className="group-hover:rotate-12 transition-transform duration-200" />
          <span className="absolute w-full h-full rounded-full border border-ink/30 animate-ping opacity-50" />
        </button>
      )}
    </>
  )
}
