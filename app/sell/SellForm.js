'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { CATEGORIES, CONDITIONS } from '@/lib/constants'

export default function SellForm({ userId }) {
  const router = useRouter()
  const [f, setF] = useState({
    title: '', price: '', category: 'electronics', condition: 'good', location: '', description: '',
  })
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const valid =
    f.title.trim().length >= 3 &&
    f.price !== '' && Number(f.price) >= 0 &&
    f.location.trim() &&
    f.description.trim()

  async function publish() {
    setBusy(true); setErr('')
    const supabase = createClient()

    const { data: listing, error } = await supabase
      .from('listings')
      .insert({
        seller_id: userId,
        title: f.title.trim(),
        description: f.description.trim(),
        price_cents: Math.round(Number(f.price) * 100),
        category: f.category,
        condition: f.condition,
        location: f.location.trim(),
      })
      .select('id')
      .single()

    if (error) { setErr(error.message); setBusy(false); return }

    // Upload photos (optional) to: <userId>/<listingId>/<file>
    const chosen = Array.from(files).slice(0, 5)
    for (let i = 0; i < chosen.length; i++) {
      const file = chosen[i]
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
      const path = `${userId}/${listing.id}/${crypto.randomUUID()}.${ext}`
      const { error: upErr } = await supabase.storage.from('listing-photos').upload(path, file)
      if (!upErr) {
        await supabase.from('listing_images').insert({ listing_id: listing.id, storage_path: path, position: i })
      }
    }

    router.push(`/listing/${listing.id}`)
    router.refresh()
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <button onClick={() => router.push('/')} className="btn-ghost mb-4"><ChevronLeft size={16} /> Cancel</button>
      <h1 className="font-display font-bold text-2xl mb-1">List an item</h1>
      <p className="text-muted mb-6">Fill in the details and your listing goes live for buyers nearby.</p>

      <label className="label">What are you selling?</label>
      <input className="field mb-4" value={f.title} onChange={set('title')} placeholder="e.g. Solid wood coffee table" />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Price (SGD)</label>
          <input className="field" type="number" min="0" step="0.01" value={f.price} onChange={set('price')} placeholder="0" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="field" value={f.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <label className="label">Condition</label>
          <select className="field" value={f.condition} onChange={set('condition')}>
            {CONDITIONS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Location</label>
          <input className="field" value={f.location} onChange={set('location')} placeholder="e.g. Tampines" />
        </div>
      </div>

      <label className="label mt-4">Photos (up to 5, optional)</label>
      <input className="field mb-4" type="file" accept="image/*" multiple onChange={(e) => setFiles(e.target.files)} />

      <label className="label">Description</label>
      <textarea className="field mb-5 resize-y" rows={4} value={f.description} onChange={set('description')} placeholder="Describe the item, its condition, and anything buyers should know." />

      {err && <p className="text-sm text-[#A63A50] mb-3">{err}</p>}

      <button onClick={publish} disabled={!valid || busy} className="btn-accent w-full justify-center">
        <Plus size={16} /> {busy ? 'Publishing…' : 'Publish listing'}
      </button>
    </main>
  )
}
