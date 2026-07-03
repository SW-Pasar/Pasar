import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Inbox, Package } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { money, conditionLabel } from '@/lib/constants'
import ListingActions from './ListingActions'

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).single()

  const { data: myListings } = await supabase
    .from('listings')
    .select('id, title, price_cents, status, condition, location, created_at')
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false })

  // RLS ensures we only receive messages for listings this user owns.
  const { data: messages } = await supabase
    .from('messages')
    .select('id, sender_name, sender_email, body, created_at, listings(title)')
    .order('created_at', { ascending: false })

  const listings = myListings || []
  const inbox = messages || []

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="font-display font-bold text-2xl">Hi, {profile?.display_name || 'there'}</h1>
      <p className="text-muted mb-6">Manage your listings and read messages from buyers.</p>

      <section className="mb-10">
        <h2 className="font-display font-semibold text-lg flex items-center gap-2 mb-3"><Package size={18} /> Your listings</h2>
        {listings.length === 0 ? (
          <div className="bg-white border border-line rounded-xl p-6 text-muted">
            You have no listings yet. <Link href="/sell" className="text-ink font-semibold underline">Post your first one.</Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {listings.map((l) => (
              <div key={l.id} className="bg-white border border-line rounded-xl p-4 flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-[180px]">
                  <Link href={`/listing/${l.id}`} className="font-display font-semibold hover:underline">{l.title}</Link>
                  <div className="text-[13px] text-muted mt-0.5">
                    {money(l.price_cents)} · {l.location} · {conditionLabel(l.condition)}
                    {l.status !== 'active' && <span className="ml-2 uppercase text-xs font-bold text-inkSoft">{l.status}</span>}
                  </div>
                </div>
                <ListingActions id={l.id} status={l.status} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display font-semibold text-lg flex items-center gap-2 mb-3"><Inbox size={18} /> Messages</h2>
        {inbox.length === 0 ? (
          <div className="bg-white border border-line rounded-xl p-6 text-muted">No messages yet.</div>
        ) : (
          <div className="grid gap-3">
            {inbox.map((m) => (
              <div key={m.id} className="bg-white border border-line rounded-xl p-4">
                <div className="text-[13px] text-muted mb-1">
                  About <span className="font-semibold text-text">{m.listings?.title || 'a listing'}</span>
                </div>
                <p className="text-text mb-2 whitespace-pre-line">{m.body}</p>
                <div className="text-[13px] text-muted">
                  From {m.sender_name} —{' '}
                  <a className="text-ink font-semibold underline" href={`mailto:${m.sender_email}`}>{m.sender_email}</a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
