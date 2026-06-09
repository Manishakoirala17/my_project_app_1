'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'

type Props = {
  customerId: number
  customerName: string
  type: 'morning' | 'evening'
  month: string
}

export default function EntryForm({ customerId, customerName, type, month }: Props) {
  const [qty, setQty] = useState(1)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const isMorning = type === 'morning'
  const label = isMorning ? '🌅 Morning Tea' : '🌙 Evening Tea'
  const today = format(new Date(), 'yyyy-MM-dd')
  const backHref = `/report/${customerId}?month=${month}`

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
    if (error) setError(error.message)
    else router.push(backHref)
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-sm mx-auto">

        {/* Back */}
        <Button variant="ghost" size="sm" className="mb-6 -ml-2 text-muted-foreground" onClick={() => router.push(backHref)}>
          <ArrowLeft className="h-4 w-4 mr-1" /> Back
        </Button>

        {/* Title */}
        <h1 className="text-2xl font-bold mb-0.5">{label}</h1>
        <p className="text-base text-muted-foreground mb-0.5">{customerName}</p>
        <p className="text-sm text-muted-foreground mb-8">{format(new Date(), 'd MMMM yyyy, EEEE')}</p>

        {/* Qty selector */}
        <Card className="mb-6">
          <CardContent className="py-6">
            <p className="text-sm font-medium text-center text-muted-foreground mb-4 uppercase tracking-wide">
              Number of cups
            </p>
            <div className="flex items-center justify-center gap-6">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="h-12 w-12 rounded-full bg-gray-100 text-2xl font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
              >
                −
              </button>
              <span className={`text-5xl font-bold w-16 text-center ${isMorning ? 'text-amber-700' : 'text-indigo-700'}`}>
                {qty}
              </span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="h-12 w-12 rounded-full bg-gray-100 text-2xl font-bold hover:bg-gray-200 transition-colors flex items-center justify-center"
              >
                +
              </button>
            </div>
          </CardContent>
        </Card>

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 text-base"
        >
          {saving ? 'Saving...' : 'Save Entry'}
        </Button>

      </div>
    </main>
  )
}
