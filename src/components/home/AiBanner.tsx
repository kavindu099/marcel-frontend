'use client'

import { Sparkles, ArrowRight } from 'lucide-react'
import { useChat } from '@/context/ChatContext'

export function AiBanner() {
  const { openChat } = useChat()

  return (
    <section className="max-w-[1400px] mx-auto px-6 lg:px-10 pb-20 lg:pb-28">
      <div className="relative bg-ink rounded-2xl overflow-hidden px-8 py-14 lg:px-16 lg:py-20">

        {/* Background layers */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[radial-gradient(circle,rgba(116,198,157,0.15)_0%,transparent_65%)]" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-[radial-gradient(circle,rgba(130,90,220,0.1)_0%,transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Left */}
          <div>
            <div className="inline-flex items-center gap-2 bg-brand-light/10 border border-brand-mid/20 rounded-full px-4 py-1.5 mb-6">
              <Sparkles size={13} className="text-brand-mid" />
              <span className="text-[11px] font-semibold tracking-wider uppercase text-brand-mid">
                AI-Powered Styling
              </span>
            </div>

            <h2 className="font-display text-[clamp(28px,4vw,48px)] font-medium leading-tight text-white mb-5">
              Your personal<br />
              <em className="font-light text-white/55">stylist, always on.</em>
            </h2>

            <p className="text-[14px] lg:text-[15px] text-white/45 leading-relaxed mb-8 max-w-md">
              Just describe what you need — occasion, mood, budget, colour. Our AI understands you like a real stylist and finds exactly the right pieces from our collection.
            </p>

            <div className="flex flex-wrap gap-4">
              <button
                onClick={openChat}
                className="inline-flex items-center gap-2.5 bg-white text-ink text-[13px] font-semibold tracking-wide px-7 py-3.5 rounded-lg hover:bg-sand-100 transition-colors group"
              >
                Start styling
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right — mock chat preview */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
            {/* Chat header */}
            <div className="flex items-center gap-3 pb-4 border-b border-white/10 mb-4">
              <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-sm">🛍️</div>
              <div>
                <p className="text-[12px] font-semibold text-white">AURA Stylist</p>
                <p className="text-[10px] text-brand-mid flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-mid inline-block" />
                  Online — ready to help
                </p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex flex-col gap-3 text-[13px]">
              <div className="self-end max-w-[75%] bg-white/15 text-white/85 rounded-2xl rounded-tr-sm px-4 py-2.5 leading-relaxed">
                I need a blue dress for a summer wedding, budget around $150
              </div>
              <div className="self-start max-w-[80%] bg-white/8 text-white/70 rounded-2xl rounded-tl-sm px-4 py-2.5 leading-relaxed">
                How lovely! I found 3 elegant blue dresses perfect for a summer wedding, all within your budget ✨
              </div>
              {/* Product chips */}
              <div className="flex gap-2 mt-1">
                {['Sapphire Wrap · $139', 'Azure Midi · $115', 'Navy Floral · $98'].map(item => (
                  <div key={item} className="text-[10px] font-medium bg-white/10 text-white/60 rounded-lg px-3 py-2 border border-white/10 leading-tight">
                    {item.split(' · ').map((p, i) => (
                      <p key={i} className={i === 0 ? 'text-white/80' : 'text-brand-mid mt-0.5'}>{p}</p>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
