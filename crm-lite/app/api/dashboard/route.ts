import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/dashboard — summary KPI metrics
export async function GET() {
  const supabase = createClient()

  const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD

  // Start of current month
  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

  // Run all queries in parallel
  const [
    { count: total_leads },
    { count: qualified_leads },
    { count: won_this_month },
    { count: tasks_due_today },
  ] = await Promise.all([
    supabase.from('leads').select('*', { count: 'exact', head: true }),
    supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('stage', 'qualified'),
    supabase
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('stage', 'won')
      .gte('created_at', monthStart),
    supabase
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'todo')
      .eq('due_date', today),
  ])

  return NextResponse.json({
    data: {
      total_leads: total_leads ?? 0,
      qualified_leads: qualified_leads ?? 0,
      won_this_month: won_this_month ?? 0,
      tasks_due_today: tasks_due_today ?? 0,
    },
    error: null,
  })
}
