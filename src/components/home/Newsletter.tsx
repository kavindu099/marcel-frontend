'use client'

import { useState } from 'react'
import { ArrowRight, Check } from 'lucide-react'

export function Newsletter() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
  }

  return (
    <section className="bg-sand-100 border-y border-rule">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div className="max-w-xl mx-auto text-center">

          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-ink-3 mb-3">
            Stay in the loop
          </p>
          <h2 className="font-display text-[clamp(24px,3.5vw,38px)] font-medium mb-3">
            Early access. Exclusive drops.
          </h2>
          <p className="text-[14px] text-ink-2 mb-8">
            Join 40,000+ members who get first access to new collections and styling tips.
          </p>

          {submitted ? (
            <div className="inline-flex items-center gap-2.5 text-brand font-semibold py-4">
              <span className="w-6 h-6 rounded-full bg-brand-light flex items-center justify-center">
                <Check size={13} className="text-brand" />
              </span>
              You&apos;re on the list — welcome aboard!
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Your email address"
                required
                className="flex-1 bg-white border border-rule-2 text-[13px] px-4 py-3.5 rounded-lg outline-none focus:border-ink transition-colors placeholder:text-ink-3"
              />
              <button
                type="submit"
                className="bg-ink text-white text-[13px] font-semibold px-5 py-3.5 rounded-lg hover:bg-ink-2 transition-colors flex items-center gap-2 shrink-0"
              >
                Subscribe
                <ArrowRight size={14} />
              </button>
            </form>
          )}

          <p className="text-[11px] text-ink-3 mt-4">
            No spam, ever. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  )
}
