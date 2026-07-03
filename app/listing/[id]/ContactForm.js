'use client'
import { useState } from 'react'
import { Mail, Send, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ContactForm({ listingId, sellerName, title }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ name: '', email: '', body: `Hi, is "${title}" still available?` })
  const [status, setStatus] = useState('idle')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const valid = f.name.trim() && /^[^@]+@[^@]+\.[^@]+$/.test(f.email) && f.body.trim()

  async function send() {
    setStatus('sending')
    const supabase = createClient()
    const { error } = await supabase.from('messages').insert({
      listing_id: listingId,
      sender_name: f.name.trim(),
      sender_email: f.email.trim(),
      body: f.body.trim(),
    })
    setStatus(error ? 'error' : 'sent')
  }

  if (status === 'sent') {
    return (
      <div className="p-4 rounded-xl bg-white border border-line flex items-center gap-2 text-text">
        <Check size={18} className="text-ink" /> Message sent to {sellerName}. They&apos;ll reply to your email.
      </div>
    )
  }

  if (!open) {
    return <button onClick={() => setOpen(true)} className="btn-accent"><Mail size={16} /> Contact seller</button>
  }

  return (
    <div className="p-4 rounded-xl bg-white border border-line">
      <p className="text-[13px] text-muted mb-3">Your message goes to the seller. Your email is shared only if they reply.</p>
      <label className="label">Your name</label>
      <input className="field mb-3" value={f.name} onChange={set('name')} />
      <label className="label">Your email</label>
      <input className="field mb-3" value={f.email} onChange={set('email')} />
      <label className="label">Message</label>
      <textarea className="field mb-3 resize-y" rows={3} value={f.body} onChange={set('body')} />
      {status === 'error' && <p className="text-sm text-[#A63A50] mb-2">Something went wrong. Please try again.</p>}
      <button onClick={send} disabled={!valid || status === 'sending'} className="btn-accent w-full justify-center">
        <Send size={15} /> {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </div>
  )
}
