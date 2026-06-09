'use client'

import { useRouter } from 'next/navigation'
import { format, addMonths, subMonths, parseISO } from 'date-fns'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function MonthSelector({ month, basePath = '/' }: { month: string; basePath?: string }) {
  const router = useRouter()
  const current = parseISO(`${month}-01`)

  const go = (m: Date) =>
    router.push(`${basePath}?month=${format(m, 'yyyy-MM')}`)

  return (
    <div className="flex items-center gap-2 bg-white border rounded-lg px-2 py-1 shadow-sm">
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => go(subMonths(current, 1))}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="text-sm font-semibold w-32 text-center">
        {format(current, 'MMMM yyyy')}
      </span>
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => go(addMonths(current, 1))}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
