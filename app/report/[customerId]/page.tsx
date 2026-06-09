import { createClient } from '@/lib/supabase/server'
import { PRICE_PER_CUP } from '@/lib/constants'
import { format, startOfMonth, endOfMonth, parseISO } from 'date-fns'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import MonthSelector from '@/components/MonthSelector'
import {
  Table, TableBody, TableCell, TableFooter,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ArrowLeft } from 'lucide-react'

export default async function ReportPage({
  params,
  searchParams,
}: {
  params: Promise<{ customerId: string }>
  searchParams: Promise<{ month?: string }>
}) {
  const { customerId } = await params
  const { month } = await searchParams

  const today = new Date()
  const selectedMonth = month ?? format(today, 'yyyy-MM')
  const monthDate = parseISO(`${selectedMonth}-01`)
  const monthStart = format(startOfMonth(monthDate), 'yyyy-MM-dd')
  const monthEnd = format(endOfMonth(monthDate), 'yyyy-MM-dd')

  const supabase = await createClient()

  const { data: customer } = await supabase
    .from('customers')
    .select('*')
    .eq('id', Number(customerId))
    .single()

  if (!customer) redirect('/')

  const { data: orders } = await supabase
    .from('orders')
    .select('date, type, qty')
    .eq('customer_id', customer.id)
    .gte('date', monthStart)
    .lte('date', monthEnd)
    .order('date', { ascending: true })

  // Group by date
  const dayMap: Record<string, { morning: number; evening: number }> = {}
  for (const o of orders ?? []) {
    if (!dayMap[o.date]) dayMap[o.date] = { morning: 0, evening: 0 }
    dayMap[o.date][o.type as 'morning' | 'evening'] += o.qty
  }

  const rows = Object.entries(dayMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, day]) => ({
      date,
      morningQty: day.morning,
      eveningQty: day.evening,
      morningAmt: day.morning * PRICE_PER_CUP,
      eveningAmt: day.evening * PRICE_PER_CUP,
      dayTotal: (day.morning + day.evening) * PRICE_PER_CUP,
    }))

  const totMorningQty = rows.reduce((s, r) => s + r.morningQty, 0)
  const totEveningQty = rows.reduce((s, r) => s + r.eveningQty, 0)
  const totMorningAmt = rows.reduce((s, r) => s + r.morningAmt, 0)
  const totEveningAmt = rows.reduce((s, r) => s + r.eveningAmt, 0)
  const grandTotal = totMorningAmt + totEveningAmt

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto p-6">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link href={`/?month=${selectedMonth}`}>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{customer.name}</h1>
            <p className="text-sm text-muted-foreground">{customer.phone}</p>
          </div>
          <MonthSelector month={selectedMonth} basePath={`/report/${customerId}`} />
        </div>

        {/* Entry buttons */}
        <div className="flex gap-3 mb-6">
          <Link href={`/entry?customer_id=${customer.id}&type=morning&month=${selectedMonth}`} className="flex-1">
            <Button variant="outline" className="w-full text-amber-700 border-amber-200 hover:bg-amber-50">
              🌅 Add Morning Entry
            </Button>
          </Link>
          <Link href={`/entry?customer_id=${customer.id}&type=evening&month=${selectedMonth}`} className="flex-1">
            <Button variant="outline" className="w-full text-indigo-700 border-indigo-200 hover:bg-indigo-50">
              🌙 Add Evening Entry
            </Button>
          </Link>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-[11px] text-amber-600 uppercase tracking-wide font-medium">🌅 Morning</p>
              <p className="text-2xl font-bold text-amber-800 mt-1">₹{totMorningAmt}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{totMorningQty} cups</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4">
              <p className="text-[11px] text-indigo-600 uppercase tracking-wide font-medium">🌙 Evening</p>
              <p className="text-2xl font-bold text-indigo-800 mt-1">₹{totEveningAmt}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{totEveningQty} cups</p>
            </CardContent>
          </Card>
          <Card className="bg-gray-900 text-white ring-0">
            <CardContent className="pt-4 pb-4">
              <p className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">💰 Total</p>
              <p className="text-2xl font-bold mt-1">₹{grandTotal}</p>
              <p className="text-xs text-gray-400 mt-0.5">{totMorningQty + totEveningQty} cups</p>
            </CardContent>
          </Card>
        </div>

        {/* Daily table */}
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50 hover:bg-gray-50">
                  <TableHead className="pl-4 w-28">Date</TableHead>
                  <TableHead className="text-center text-amber-700">Morning<br /><span className="font-normal text-xs">(cups)</span></TableHead>
                  <TableHead className="text-right text-amber-700">Morning<br /><span className="font-normal text-xs">Amount</span></TableHead>
                  <TableHead className="text-center text-indigo-700">Evening<br /><span className="font-normal text-xs">(cups)</span></TableHead>
                  <TableHead className="text-right text-indigo-700">Evening<br /><span className="font-normal text-xs">Amount</span></TableHead>
                  <TableHead className="text-right pr-4 font-semibold">Day Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-12 text-sm">
                      No entries for {format(monthDate, 'MMMM yyyy')}
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((row) => (
                    <TableRow key={row.date}>
                      <TableCell className="pl-4 font-medium text-sm">
                        {format(parseISO(row.date), 'd MMM, EEE')}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.morningQty > 0
                          ? <Badge variant="secondary" className="bg-amber-50 text-amber-700 hover:bg-amber-50">{row.morningQty}</Badge>
                          : <span className="text-gray-300 text-sm">—</span>}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {row.morningQty > 0 ? `₹${row.morningAmt}` : <span className="text-gray-300">—</span>}
                      </TableCell>
                      <TableCell className="text-center">
                        {row.eveningQty > 0
                          ? <Badge variant="secondary" className="bg-indigo-50 text-indigo-700 hover:bg-indigo-50">{row.eveningQty}</Badge>
                          : <span className="text-gray-300 text-sm">—</span>}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {row.eveningQty > 0 ? `₹${row.eveningAmt}` : <span className="text-gray-300">—</span>}
                      </TableCell>
                      <TableCell className="text-right pr-4 font-semibold text-sm">
                        ₹{row.dayTotal}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell className="pl-4 font-bold text-sm">Grand Total</TableCell>
                  <TableCell className="text-center font-bold text-amber-700">{totMorningQty}</TableCell>
                  <TableCell className="text-right font-bold text-amber-700">₹{totMorningAmt}</TableCell>
                  <TableCell className="text-center font-bold text-indigo-700">{totEveningQty}</TableCell>
                  <TableCell className="text-right font-bold text-indigo-700">₹{totEveningAmt}</TableCell>
                  <TableCell className="text-right pr-4 font-bold text-base">₹{grandTotal}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

      </div>
    </main>
  )
}
