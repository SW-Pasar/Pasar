import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import SellForm from './SellForm'

export const dynamic = 'force-dynamic'

export default async function SellPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  return <SellForm userId={user.id} />
}
