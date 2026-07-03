import Link from 'next/link'
import { MapPin, Tag } from 'lucide-react'
import { money, catOf, conditionLabel, publicImageUrl } from '@/lib/constants'

export default function ListingCard({ item }) {
  const c = catOf(item.category)
  const images = (item.listing_images || []).slice().sort((a, b) => a.position - b.position)
  const img = images[0] ? publicImageUrl(images[0].storage_path) : null

  return (
    <Link
      href={`/listing/${item.id}`}
      className="group bg-white border border-line rounded-2xl overflow-hidden flex flex-col transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative h-40" style={img ? undefined : { background: `linear-gradient(135deg, ${c.grad[0]}, ${c.grad[1]})` }}>
        {img
          ? <img src={img} alt={item.title} className="w-full h-40 object-cover" />
          : <div className="w-full h-full grid place-items-center text-5xl">{c.emoji}</div>}
        <span className="absolute left-3 bottom-3 price-tag text-sm">
          <Tag size={12} /> {money(item.price_cents)}
        </span>
      </div>
      <div className="p-3.5">
        <div className="font-display font-semibold text-[15px] leading-snug">{item.title}</div>
        <div className="flex items-center gap-1.5 mt-2 text-muted text-[13px]">
          <MapPin size={13} /> {item.location} <span className="opacity-50">·</span> {conditionLabel(item.condition)}
        </div>
      </div>
    </Link>
  )
}
