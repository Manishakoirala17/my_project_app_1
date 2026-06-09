import { createClient } from '@/lib/supabase/server'
import { PRICE_PER_CUP } from '@/lib/constants'
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import MonthSelector from '@/components/MonthSelector'
import { ChevronRight } from 'lucide-react'

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>
}) {
  const { month } = await searchParams
  const today = new Date()
  const selectedMonth = month ?? format(today, 'yyyy-MM')
  const monthDate = parseISO(`${selectedMonth}-01`)
  const monthStart = format(startOfMonth(monthDate), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(monthDate), 'yyyy-MM-dd')

  const supabase = await createClient()
  const [{ data: customers }, { data: orders }] = await Promise.all([
    supabase.from('customers').select('*').order('name'),
    supabase
      .from('orders')
      .select('customer_id, qty')
      .gte('date', monthStart)
      .lte('date', monthEnd),
  ])

  const totals: Record<number, number> = {}
  for (const o of orders ?? []) {
    totals[o.customer_id] = (totals[o.customer_id] ?? 0) + o.qty * PRICE_PER_CUP
  }
  const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0)

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-lg mx-auto p-6">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">☕ Café Billing</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Monthly tea billing tracker</p>
        </div>

        {/* Month filter */}
        <div className="flex justify-center mb-6">
          <MonthSelector month={selectedMonth} />
        </div>

        {/* Customer cards */}
        <div className="grid gap-3 mb-6">
          {(customers ?? []).map((c) => {
            const total = totals[c.id] ?? 0
            return (
              <Link key={c.id} href={`/report/${c.id}?month=${selectedMonth}`} className="block">
                <Card className="cursor-pointer hover:shadow-md transition-all hover:ring-1 hover:ring-primary/20 active:scale-[0.99]">
                  <CardContent className="flex items-center gap-4 py-5 px-5">
                    {/* Avatar */}
                    <div className="h-11 w-11 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-base font-bold text-primary">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-base truncate">{c.name}</p>
                      <p className="text-sm text-muted-foreground">{c.phone}</p>
                    </div>

                    {/* Amount */}
                    <div className="text-right shrink-0">
                      <p className={`text-xl font-bold ${total > 0 ? 'text-gray-900' : 'text-muted-foreground'}`}>
                        ₹{total}
                      </p>
                      <p className="text-xs text-muted-foreground">this month</p>
                    </div>

                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Grand total */}
        <Card className="bg-gray-900 text-white ring-0">
          <CardContent className="flex items-center justify-between py-5 px-5">
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-medium">Grand Total</p>
              <p className="text-sm text-gray-300 mt-0.5">{format(monthDate, 'MMMM yyyy')} · all customers</p>
            </div>
            <p className="text-3xl font-bold">₹{grandTotal}</p>
          </CardContent>
        </Card>

      </div>
    </main>
  )
}
