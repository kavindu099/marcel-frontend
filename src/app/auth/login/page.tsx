'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    // TODO: connect to backend auth
    await new Promise(r => setTimeout(r, 1000))
    setLoading(false)
  }

  return (
    <div className="min-h-dvh bg-sand-50 flex">

      {/* Left panel — editorial */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] bg-ink px-14 py-12 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[radial-gradient(circle,rgba(116,198,157,0.1)_0%,transparent_65%)]" />
        <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-[radial-gradient(circle,rgba(130,90,220,0.08)_0%,transparent_65%)]" />

        <Link href="/" className="font-display text-2xl font-medium italic text-white">
          AURA
        </Link>

        <div className="relative z-10">
          <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-brand-mid mb-4">
            Your style, elevated
          </p>
          <h2 className="font-display text-[clamp(32px,3.5vw,52px)] font-medium leading-tight text-white mb-6">
            Welcome<br />
            <em className="font-light text-white/50">back.</em>
          </h2>
          <p className="text-[14px] text-white/40 leading-relaxed max-w-xs">
            Sign in to access your personal stylist, saved looks, and order history.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl p-4">
          <Sparkles size={16} className="text-brand-mid shrink-0" />
          <p className="text-[12px] text-white/55 leading-relaxed">
            <span className="font-semibold text-white/80">AI Stylist included</span> — describe your occasion and get personalised recommendations instantly.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center px-6 py-16 lg:py-12">
        <div className="w-full max-w-[380px]">

          {/* Mobile logo */}
          <Link href="/" className="font-display text-2xl font-medium italic text-ink block mb-10 lg:hidden">
            AURA
          </Link>

          <h1 className="text-[26px] font-display font-medium text-ink mb-1">Sign in</h1>
          <p className="text-[13px] text-ink-3 mb-8">
            New here?{' '}
            <Link href="/auth/register" className="text-ink font-semibold hover:opacity-70 transition-opacity">
              Create an account
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold tracking-wider uppercase text-ink-3 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full bg-white border border-rule-2 text-[14px] text-ink placeholder:text-ink-3 px-4 py-3.5 rounded-xl outline-none focus:border-ink transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[11px] font-semibold tracking-wider uppercase text-ink-3">
                  Password
                </label>
                <Link href="/auth/forgot-password" className="text-[11px] text-ink-3 hover:text-ink transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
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

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2.5 bg-ink text-white text-[13px] font-semibold tracking-wide py-4 rounded-xl hover:bg-ink-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-px bg-rule" />
            <span className="text-[11px] text-ink-3 font-medium">or continue with</span>
            <div className="flex-1 h-px bg-rule" />
          </div>

          {/* Social */}
          <button className="w-full flex items-center justify-center gap-3 border border-rule-2 text-[13px] font-semibold text-ink py-3.5 rounded-xl hover:bg-sand-100 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>
        </div>
      </div>
    </div>
  )
}
