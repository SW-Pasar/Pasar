'use client'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function LogoutButton() {
  const router = useRouter()
  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }
  return (
    <button onClick={logout} className="text-sm font-semibold px-3 py-2 inline-flex items-center gap-1.5">
      <LogOut size={15} /> Log out
    </button>
  )
}
