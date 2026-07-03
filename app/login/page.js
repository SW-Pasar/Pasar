'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Tag } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [f, setF] = useState({ name: '', email: '', password: '' })
  const [agree, setAgree] = useState(false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  // On sign-up the user must tick the agreement. Logging in doesn't re-require it.
  const needsAgreement = mode === 'signup'
  const agreementOk = !needsAgreement || agree

  async function submitEmail() {
    if (!agreementOk) { setMsg('Please agree to the Terms of Use to continue.'); return }
    setBusy(true); setMsg('')
    const supabase = createClient()

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email: f.email.trim(),
        password: f.password,
        options: { data: { display_name: f.name.trim() } },
      })
      if (error) { setMsg(error.message); setBusy(false); return }
      if (!data.session) {
        setMsg('Account created. Check your email to confirm, then log in.')
        setMode('login'); setBusy(false); return
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: f.email.trim(),
        password: f.password,
      })
      if (error) { setMsg(error.message); setBusy(false); return }
    }
    router.push('/dashboard')
    router.refresh()
  }

  async function submitGoogle() {
    if (!agreementOk) { setMsg('Please agree to the Terms of Use to continue.'); return }
    setBusy(true); setMsg('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { setMsg(error.message); setBusy(false) }
    // On success the browser is redirected to Google, so nothing else to do here.
  }

  const emailValid =
    /^[^@]+@[^@]+\.[^@]+$/.test(f.email) &&
    f.password.length >= 6 &&
    (mode === 'login' || f.name.trim())

  return (
    <main className="mx-auto max-w-md px-5 py-12">
      <div className="flex items-center gap-2 justify-center mb-6">
        <span className="grid place-items-center w-9 h-9 rounded-tag bg-accent text-ink"><Tag size={18} /></span>
        <span className="font-display font-bold text-2xl tracking-tight">Pasar</span>
      </div>

      <div className="bg-white border border-line rounded-2xl p-6">
        <div className="flex gap-2 mb-5">
          <button onClick={() => { setMode('login'); setMsg('') }} className={`flex-1 py-2 rounded-lg font-semibold text-sm ${mode === 'login' ? 'bg-ink text-white' : 'bg-cream text-text'}`}>Log in</button>
          <button onClick={() => { setMode('signup'); setMsg('') }} className={`flex-1 py-2 rounded-lg font-semibold text-sm ${mode === 'signup' ? 'bg-ink text-white' : 'bg-cream text-text'}`}>Sign up</button>
        </div>

        {/* Agreement gate — shown on sign-up, required before any account is created */}
        {needsAgreement && (
          <label className="flex items-start gap-2.5 mb-4 text-[13px] text-text cursor-pointer">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#0E3B34] shrink-0"
            />
            <span>
              I have read and agree to the{' '}
              <Link href="/terms" target="_blank" className="text-ink font-semibold underline">Terms of Use</Link>, and I understand the
              site administrator may decline account creation, suspend or disable accounts, and remove any listing at their discretion.
            </span>
          </label>
        )}

        {/* Google */}
        <button
          onClick={submitGoogle}
          disabled={busy || !agreementOk}
          className="btn-ghost w-full justify-center mb-3"
        >
          <GoogleMark /> Continue with Google
        </button>

        <div className="flex items-center gap-3 my-4 text-muted text-xs">
          <span className="h-px bg-line flex-1" /> or use email <span className="h-px bg-line flex-1" />
        </div>

        {/* Email + password */}
        {mode === 'signup' && (
          <>
            <label className="label">Display name</label>
            <input className="field mb-3" value={f.name} onChange={set('name')} placeholder="How buyers will see you" />
          </>
        )}
        <label className="label">Email</label>
        <input className="field mb-3" type="email" value={f.email} onChange={set('email')} placeholder="you@email.com" />
        <label className="label">Password</label>
        <input className="field mb-4" type="password" value={f.password} onChange={set('password')} placeholder="At least 6 characters" />

        {msg && <p className="text-sm text-inkSoft mb-3">{msg}</p>}

        <button onClick={submitEmail} disabled={!emailValid || busy || !agreementOk} className="btn-accent w-full justify-center">
          {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}
        </button>
      </div>
    </main>
  )
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  )
}
