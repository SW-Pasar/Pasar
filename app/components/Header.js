import Link from 'next/link'
import { Tag, Search, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/app/components/LogoutButton'

export default async function Header() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <header className="sticky top-0 z-30 bg-ink text-white">
      <div className="mx-auto max-w-5xl px-5 py-3 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="grid place-items-center w-8 h-8 rounded-tag bg-accent text-ink">
            <Tag size={16} />
          </span>
          <span className="font-display font-bold text-xl tracking-tight">Pasar</span>
        </Link>

        <form action="/" className="flex-1 max-w-md hidden sm:flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
          <Search size={16} className="opacity-80" />
          <input
            name="q"
            placeholder="Search listings…"
            className="bg-transparent outline-none text-white placeholder-white/60 w-full text-sm"
          />
        </form>

        <nav className="ml-auto flex items-center gap-1">
          {user ? (
            <>
              <Link href="/dashboard" className="text-sm font-semibold px-3 py-2">Dashboard</Link>
              <LogoutButton />
              <Link href="/sell" className="btn-accent"><Plus size={16} /> Sell an item</Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-semibold px-3 py-2">Log in</Link>
              <Link href="/sell" className="btn-accent"><Plus size={16} /> Sell an item</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
