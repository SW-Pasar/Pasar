import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { CATEGORIES } from '@/lib/constants'
import ListingCard from '@/app/components/ListingCard'

export const dynamic = 'force-dynamic'

export default async function Home({ searchParams }) {
  const q = (searchParams?.q || '').trim()
  const cat = searchParams?.cat || ''
  const supabase = createClient()

  // Who's viewing? If signed in, look up their name to greet them.
  const { data: { user } } = await supabase.auth.getUser()
  let displayName = null
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .single()
    displayName = profile?.display_name || null
  }

  let query = supabase
    .from('listings')
    .select('id, title, price_cents, category, condition, location, listing_images(storage_path, position)')
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(60)

  if (cat) query = query.eq('category', cat)
  if (q) {
    const safe = q.replace(/[,%()]/g, ' ')
    query = query.or(`title.ilike.%${safe}%,description.ilike.%${safe}%`)
  }

  const { data: listings, error } = await query
  const items = listings || []

  const chip = (key, label) => {
    const params = new URLSearchParams()
    if (key) params.set('cat', key)
    if (q) params.set('q', q)
    const href = params.toString() ? `/?${params.toString()}` : '/'
    const active = cat === key
    return (
      <Link
        key={key || 'all'}
        href={href}
        className={`whitespace-nowrap px-3.5 py-2 rounded-full text-sm font-semibold border transition ${
          active ? 'bg-ink text-white border-ink' : 'bg-white text-text border-line hover:border-ink'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pt-6 pb-4">
      <div className="mb-4">
        {displayName && (
          <p className="text-inkSoft font-display font-semibold mb-1">
            Welcome back, {displayName} 👋
          </p>
        )}
        <h1 className="font-display font-bold text-2xl md:text-3xl tracking-tight">
          Buy &amp; sell around the neighbourhood
        </h1>
        <p className="text-muted mt-1">
          {items.length} {items.length === 1 ? 'listing' : 'listings'}
          {q ? ` for “${q}”` : ''}
        </p>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-3 mb-2">
        {chip('', 'All')}
        {CATEGORIES.map((c) => chip(c.key, c.label))}
      </div>

      {error && (
        <p className="text-muted py-8">Couldn&apos;t load listings. Check your Supabase keys in .env.local.</p>
      )}

      {!error && items.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl">🔍</div>
          <div className="font-display font-semibold text-xl mt-2">Nothing here yet</div>
          <p className="text-muted max-w-sm mx-auto mt-2 mb-5">
            No listings match. Try a different keyword or category — or be the first to post one.
          </p>
          <Link href="/sell" className="btn-accent">List an item</Link>
        </div>
      ) : (
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
          {items.map((it) => <ListingCard key={it.id} item={it} />)}
        </div>
      )}
    </main>
  )
}
