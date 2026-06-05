import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export default async function Home() {
  const supabase = await createClient()
  const { data, error } = await supabase.from('customers').select('*')

  return (
    <main className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-6">☕ Café Billing</h1>
      {error && <p className="text-red-500 mb-4">Error: {error.message}</p>}
      {data?.map((c) => (
        <div key={c.id} className="p-4 border rounded-xl mb-4 shadow-sm bg-white">
          <p className="font-semibold text-lg">{c.name}</p>
          <p className="text-sm text-gray-500 mb-4">{c.phone}</p>
          <div className="flex gap-2">
            <Link
              href={`/entry?customer_id=${c.id}&type=morning`}
              className="flex-1 text-center py-2 text-sm font-medium bg-amber-100 text-amber-800 rounded-lg hover:bg-amber-200 transition-colors"
            >
              Morning Entry
            </Link>
            <Link
              href={`/entry?customer_id=${c.id}&type=evening`}
              className="flex-1 text-center py-2 text-sm font-medium bg-indigo-100 text-indigo-800 rounded-lg hover:bg-indigo-200 transition-colors"
            >
              Evening Entry
            </Link>
            <Link
              href={`/bill?customer_id=${c.id}`}
              className="flex-1 text-center py-2 text-sm font-medium bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors"
            >
              Bill
            </Link>
          </div>
        </div>
      ))}
    </main>
  )
}
