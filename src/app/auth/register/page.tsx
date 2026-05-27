'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react'

const PERKS = [
  'Personalised AI style recommendations',
  'Early access to new collections',
  'Free express shipping on first order',
  'Saved wishlists and order tracking',
]

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    // TODO: connect to backend auth
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
  }

  return (
    <div className="min-h-dvh bg-sand-50 flex">

      {/* Left — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-16 order-last lg:order-first">
        <div className="w-full max-w-[380px]">

          <Link href="/" className="font-display text-2xl font-medium italic text-ink block mb-10 lg:hidden">
            AURA
          </Link>

          <h1 className="text-[26px] font-display font-medium text-ink mb-1">Create account</h1>
          <p className="text-[13px] text-ink-3 mb-8">
            Already have one?{' '}
            <Link href="/auth/login" className="text-ink font-semibold hover:opacity-70 transition-opacity">
              Sign in
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-ink-3 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
                required
                className="w-full bg-white border border-rule-2 text-[14px] text-ink placeholder:text-ink-3 px-4 py-3.5 rounded-xl outline-none focus:border-ink transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-ink-3 mb-2">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full bg-white border border-rule-2 text-[14px] text-ink placeholder:text-ink-3 px-4 py-3.5 rounded-xl outline-none focus:border-ink transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-ink-3 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  className="w-full bg-white border border-rule-2 text-[14px] text-ink placeholder:text-ink-3 px-4 py-3.5 rounded-xl outline-none focus:border-ink transition-colors pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-3 hover:text-ink transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-ink-3 leading-relaxed">
              By creating an account you agree to our{' '}
              <Link href="/terms" className="underline hover:text-ink transition-colors">Terms</Link>
              {' '}and{' '}
              <Link href="/privacy" className="underline hover:text-ink transition-colors">Privacy Policy</Link>.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 bg-ink text-white text-[13px] font-semibold tracking-wide py-4 rounded-xl hover:bg-ink-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Right — editorial */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-sand-200 px-14 py-12 relative overflow-hidden">
        <Link href="/" className="font-display text-2xl font-medium italic text-ink">
          AURA
        </Link>

        <div>
          <h2 className="font-display text-[clamp(28px,3vw,44px)] font-medium leading-tight text-ink mb-8">
            Join AURA.<br />
            <em className="font-light text-ink-3">Style starts here.</em>
          </h2>

          <ul className="space-y-4">
            {PERKS.map(perk => (
              <li key={perk} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-brand-light border border-brand-mid flex items-center justify-center shrink-0">
                  <Check size={11} className="text-brand" />
                </span>
                <span className="text-[13px] text-ink-2">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[12px] text-ink-3">
          Free to join. Cancel anytime.
        </p>
      </div>
    </div>
  )
}
