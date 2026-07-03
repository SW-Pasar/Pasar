'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function ListingActions({ id, status }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function markSold() {
    setBusy(true)
    const supabase = createClient()
    await supabase.from('listings').update({ status: status === 'sold' ? 'active' : 'sold' }).eq('id', id)
    router.refresh(); setBusy(false)
  }

  async function remove() {
    if (!confirm('Delete this listing permanently?')) return
    setBusy(true)
    const supabase = createClient()
    await supabase.from('listings').delete().eq('id', id)
    router.refresh(); setBusy(false)
  }

  return (
    <div className="flex gap-2">
      <button onClick={markSold} disabled={busy} className="btn-ghost text-xs py-2">
        {status === 'sold' ? 'Mark active' : 'Mark sold'}
      </button>
      <button onClick={remove} disabled={busy} className="btn-ghost text-xs py-2 text-[#A63A50] border-[#E3C4CB]">
        Delete
      </button>
    </div>
  )
}
