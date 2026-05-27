'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useChat } from '@/context/ChatContext'

export function Hero() {
  const { openChat } = useChat()

  return (
    <section className="relative min-h-dvh bg-ink overflow-hidden flex items-end">

      {/* Background — editorial gradient layers */}
      <div className="absolute inset-0">
        {/* Base warm dark */}
        <div className="absolute inset-0 bg-[#0d0c0b]" />

        {/* Soft ambient light — top right */}
        <div className="absolute -top-32 -right-32 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(116,198,157,0.07)_0%,transparent_65%)]" />

        {/* Warm glow — bottom left */}
        <div className="absolute -bottom-24 -left-16 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(180,130,80,0.06)_0%,transparent_65%)]" />

        {/* Editorial grid lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />

        {/* Large decorative letter */}
        <div className="absolute right-[5%] top-1/2 -translate-y-1/2 font-display text-[30vw] font-bold italic text-white opacity-[0.025] select-none leading-none">
          A
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 pb-20 lg:pb-28 w-full">
        <div className="max-w-3xl">

          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8">
            <span className="w-8 h-px bg-brand-mid" />
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-mid">
              Autumn · Winter 2025
            </span>
          </div>

          {/* Heading */}
          <h1 className="font-display text-[clamp(52px,9vw,112px)] font-medium leading-[0.95] tracking-tight text-white mb-8">
            Dress<br />
            <em className="font-light text-white/60">the</em>{' '}
            Moment.
          </h1>

          {/* Subtext */}
          <p className="text-[15px] lg:text-[17px] text-white/45 leading-relaxed max-w-md mb-12 font-sans">
            Curated fashion for every occasion. Tell our AI stylist what you need and discover your perfect look — in seconds.
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2.5 bg-white text-ink text-[13px] font-semibold tracking-wide px-8 py-4 hover:bg-sand-100 transition-colors duration-200"
            >
              Shop Collection
              <ArrowRight size={15} />
            </Link>

            <button
              onClick={openChat}
              className="inline-flex items-center gap-2.5 border border-white/20 text-white text-[13px] font-semibold tracking-wide px-8 py-4 hover:bg-white/8 hover:border-white/40 transition-all duration-200"
            >
              <Sparkles size={14} className="text-brand-mid" />
              Try AI Stylist
            </button>
          </div>

          {/* Stats row */}
          <div className="flex items-center gap-8 mt-16 pt-8 border-t border-white/8">
            {[
              { value: '4,000+', label: 'Curated pieces' },
              { value: '180+', label: 'Global brands' },
              { value: '48h', label: 'Express delivery' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="font-display text-2xl font-medium text-white">{stat.value}</p>
                <p className="text-[11px] text-white/35 tracking-wide mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 right-10 hidden lg:flex flex-col items-center gap-2">
        <span className="text-[10px] tracking-[0.2em] uppercase text-white/25 [writing-mode:vertical-rl]">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-white/20 to-transparent" />
      </div>
    </section>
  )
}
