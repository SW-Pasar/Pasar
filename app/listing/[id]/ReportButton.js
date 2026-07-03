'use client'
import { useState } from 'react'
import { Flag } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function ReportButton({ listingId }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [done, setDone] = useState(false)

  async function submit() {
    const supabase = createClient()
    await supabase.from('reports').insert({ listing_id: listingId, reason: reason.trim() || 'Reported by a user' })
    setDone(true)
  }

  if (done) return <span className="text-sm text-muted inline-flex items-center gap-1.5"><Flag size={14} /> Reported — thank you</span>
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-sm font-semibold text-[#A63A50] inline-flex items-center gap-1.5">
        <Flag size={14} /> Report listing
      </button>
    )
  }
  return (
    <div className="p-3 rounded-xl bg-white border border-line max-w-sm">
      <label className="label">Why are you reporting this?</label>
      <textarea className="field mb-2 resize-y" rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. prohibited item, scam, wrong category" />
      <div className="flex gap-2">
        <button onClick={submit} className="btn-accent text-xs py-2">Submit report</button>
        <button onClick={() => setOpen(false)} className="btn-ghost text-xs py-2">Cancel</button>
      </div>
    </div>
  )
}
