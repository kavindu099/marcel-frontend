'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, Search, User, Menu, X, Sparkles } from 'lucide-react'
import { useCart } from '@/context/CartContext'
import { useChat } from '@/context/ChatContext'

const NAV_LINKS = [
  { label: 'New In', href: '/products?filter=new' },
  { label: 'Dresses', href: '/products?category=Dresses' },
  { label: 'Tops', href: '/products?category=Tops' },
  { label: 'Sale', href: '/products?filter=sale' },
  { label: 'Fitting Room', href: '/tryon' },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { openCart, itemCount } = useCart()
  const { openChat } = useChat()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-sm border-b border-rule shadow-[0_1px_0_0_#e8e5df]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-[72px]">

            {/* Logo */}
            <Link
              href="/"
              className={`font-display text-[22px] font-medium italic tracking-tight hover:opacity-75 transition-opacity ${scrolled ? 'text-ink' : 'text-white'}`}
            >
              AURA
            </Link>

            {/* Desktop nav — centered */}
            <nav className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[13px] font-medium tracking-widest uppercase transition-colors duration-150 relative group ${scrolled ? 'text-ink-2 hover:text-ink' : 'text-white/70 hover:text-white'}`}
                >
                  {link.label}
                  <span className={`absolute -bottom-0.5 left-0 w-0 h-px group-hover:w-full transition-all duration-200 ${scrolled ? 'bg-ink' : 'bg-white'}`} />
                </Link>
              ))}
            </nav>

            {/* Icons */}
            <div className="flex items-center gap-1">
              {/* AI Chat button */}
              <button
                onClick={openChat}
                className={`hidden lg:flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase px-3 py-1.5 rounded-full transition-all duration-200 mr-2 ${scrolled ? 'text-brand bg-brand-light hover:bg-brand hover:text-white' : 'text-white border border-white/25 hover:bg-white/10'}`}
                aria-label="Open AI Shopping Assistant"
              >
                <Sparkles size={12} />
                AI Stylist
              </button>

              <button
                className={`p-2.5 transition-colors rounded-md ${scrolled ? 'text-ink-2 hover:text-ink hover:bg-sand-100' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              <Link
                href="/auth/login"
                className={`hidden md:flex p-2.5 transition-colors rounded-md ${scrolled ? 'text-ink-2 hover:text-ink hover:bg-sand-100' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                aria-label="Account"
              >
                <User size={18} />
              </Link>

              <button
                onClick={openCart}
                className={`relative p-2.5 transition-colors rounded-md ${scrolled ? 'text-ink-2 hover:text-ink hover:bg-sand-100' : 'text-white/70 hover:text-white hover:bg-white/10'}`}
                aria-label={`Cart (${itemCount} items)`}
              >
                <ShoppingBag size={18} />
                {itemCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-ink text-white text-[10px] font-bold flex items-center justify-center rounded-full px-0.5">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(true)}
                className={`lg:hidden p-2.5 transition-colors ${scrolled ? 'text-ink-2 hover:text-ink' : 'text-white/70 hover:text-white'}`}
                aria-label="Open menu"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile nav overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <button
            className="absolute inset-0 bg-black/30 overlay-fade w-full cursor-default"
            onClick={() => setMobileOpen(false)}
            onKeyDown={e => e.key === 'Escape' && setMobileOpen(false)}
            aria-label="Close menu"
          />

          {/* Panel */}
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm bg-white slide-in-right flex flex-col">
            <div className="flex items-center justify-between px-6 h-16 border-b border-rule">
              <Link
                href="/"
                className="font-display text-[22px] font-medium italic"
                onClick={() => setMobileOpen(false)}
              >
                AURA
              </Link>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-ink-2 hover:text-ink transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="flex-1 px-6 py-8 flex flex-col gap-1">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-[28px] font-display font-medium py-3 border-b border-rule text-ink hover:text-ink-2 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="px-6 pb-8 flex flex-col gap-3">
              <button
                onClick={() => { openChat(); setMobileOpen(false) }}
                className="flex items-center justify-center gap-2 w-full py-3 bg-ink text-white text-sm font-semibold tracking-wide rounded-lg hover:bg-ink-2 transition-colors"
              >
                <Sparkles size={14} />
                AI Stylist
              </button>
              <Link
                href="/auth/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-2 w-full py-3 border border-rule text-sm font-semibold tracking-wide rounded-lg hover:bg-sand-100 transition-colors"
              >
                <User size={14} />
                Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
