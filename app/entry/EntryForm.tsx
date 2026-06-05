'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'

type Props = {
  customerId: number
  customerName: string
  type: 'morning' | 'evening'
}

export default function EntryForm({ customerId, customerName, type }: Props) {
  const [qty, setQty] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const label = type === 'morning' ? '🌅 Morning Tea' : '🌙 Evening Tea'
  const today = format(new Date(), 'yyyy-MM-dd')

  async function handleSave() {
    setSaving(true)
    setError(null)
    const { error } = await supabase.from('orders').insert({
      customer_id: customerId,
      type,
      qty,
      date: today,
    })
    setSaving(false)
    if (error) {
      setError(error.message)
    } else {
      router.push('/')
    }
  }

  return (
    <main className="p-6 max-w-sm mx-auto">
      <button
        onClick={() => router.push('/')}
        className="text-sm text-gray-500 mb-6 hover:text-gray-800"
      >
        ← Back
      </button>

      <h1 className="text-2xl font-bold mb-1">{label}</h1>
      <p className="text-gray-600 mb-1">{customerName}</p>
      <p className="text-sm text-gray-400 mb-8">{today}</p>

      <div className="flex items-center justify-between mb-8">
        <span className="text-lg font-medium">Qty</span>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-10 h-10 rounded-full bg-gray-100 text-xl font-bold hover:bg-gray-200"
          >
            −
          </button>
          <span className="text-2xl font-bold w-8 text-center">{qty}</span>
          <button
            onClick={() => setQty((q) => q + 1)}
            className="w-10 h-10 rounded-full bg-gray-100 text-xl font-bold hover:bg-gray-200"
          >
            +
          </button>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-700 disabled:opacity-50 transition-colors"
      >
        {saving ? 'Saving...' : 'Save Entry'}
      </button>
    </main>
  )
}
