import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronLeft, MapPin, Tag } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { money, catOf, conditionLabel, publicImageUrl } from '@/lib/constants'
import ContactForm from './ContactForm'
import ReportButton from './ReportButton'

export const dynamic = 'force-dynamic'

function timeAgo(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (days <= 0) return 'today'
  if (days === 1) return '1 day ago'
  return `${days} days ago`
}

export default async function ListingPage({ params }) {
  const supabase = createClient()
  const { data: item } = await supabase
    .from('listings')
    .select('*, profiles(display_name), listing_images(storage_path, position)')
    .eq('id', params.id)
    .single()

  if (!item) notFound()

  const c = catOf(item.category)
  const images = (item.listing_images || []).slice().sort((a, b) => a.position - b.position)
  const seller = item.profiles?.display_name || 'Seller'

  return (
    <main className="mx-auto max-w-5xl px-5 pt-6">
      <Link href="/" className="btn-ghost mb-4"><ChevronLeft size={16} /> Back to listings</Link>

      <div className="grid gap-7 md:grid-cols-[1.1fr_.9fr] items-start">
        <div className="rounded-2xl overflow-hidden border border-line">
          {images.length > 0 ? (
            <div className="flex flex-col gap-1 bg-white">
              {images.map((im) => (
                <img key={im.storage_path} src={publicImageUrl(im.storage_path)} alt={item.title} className="w-full object-cover" />
              ))}
            </div>
          ) : (
            <div className="h-80 grid place-items-center text-8xl" style={{ background: `linear-gradient(135deg, ${c.grad[0]}, ${c.grad[1]})` }}>
              {c.emoji}
            </div>
          )}
        </div>

        <div>
          <span className="inline-flex items-center gap-1.5 text-inkSoft text-[13px] font-semibold">{c.emoji} {c.label}</span>
          <h1 className="font-display font-bold text-2xl md:text-3xl leading-tight mt-2 mb-3">{item.title}</h1>
          <span className="price-tag text-xl"><Tag size={16} /> {money(item.price_cents)}</span>

          <div className="flex flex-wrap gap-4 text-muted text-sm my-4">
            <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {item.location}</span>
            <span>{conditionLabel(item.condition)}</span>
            <span>{timeAgo(item.created_at)}</span>
          </div>

          <p className="text-text leading-relaxed whitespace-pre-line">{item.description}</p>

          <div className="mt-5 p-4 rounded-xl bg-white border border-line">
            <div className="text-[13px] text-muted">Listed by</div>
            <div className="font-display font-semibold">{seller}</div>
            <div className="text-[13px] text-muted mt-0.5">Contact details stay private until you message.</div>
          </div>

          {item.status === 'active' ? (
            <div className="mt-5">
              <ContactForm listingId={item.id} sellerName={seller} title={item.title} />
              <div className="mt-3"><ReportButton listingId={item.id} /></div>
            </div>
          ) : (
            <p className="mt-5 text-muted font-semibold">This listing is no longer available.</p>
          )}
        </div>
      </div>
    </main>
  )
}
