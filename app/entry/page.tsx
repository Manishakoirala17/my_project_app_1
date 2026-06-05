import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EntryForm from './EntryForm'

export default async function EntryPage({
  searchParams,
}: {
  searchParams: Promise<{ customer_id?: string; type?: string }>
}) {
  const { customer_id, type } = await searchParams

  if (!customer_id || (type !== 'morning' && type !== 'evening')) {
    redirect('/')
  }

  const supabase = await createClient()
  const { data: customer } = await supabase
    .from('customers')
    .select('id, name')
    .eq('id', Number(customer_id))
    .single()

  if (!customer) redirect('/')

  return (
    <EntryForm
      customerId={customer.id}
      customerName={customer.name}
      type={type}
    />
  )
}
