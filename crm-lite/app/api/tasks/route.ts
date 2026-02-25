import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/tasks — list tasks, optionally filtered
export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const contact_id = searchParams.get('contact_id')
  const lead_id = searchParams.get('lead_id')

  let query = supabase
    .from('tasks')
    .select('*, contact:contacts(id, name), lead:leads(id, title)')
    .order('due_date', { ascending: true, nullsFirst: false })

  if (status) query = query.eq('status', status)
  if (contact_id) query = query.eq('contact_id', contact_id)
  if (lead_id) query = query.eq('lead_id', lead_id)

  const { data, error } = await query

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null })
}

// POST /api/tasks
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const body = await req.json()

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      contact_id: body.contact_id || null,
      lead_id: body.lead_id || null,
      title: body.title,
      due_date: body.due_date || null,
      status: body.status || 'todo',
    })
    .select('*, contact:contacts(id, name), lead:leads(id, title)')
    .single()

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null }, { status: 201 })
}

// PATCH /api/tasks?id=...
export async function PATCH(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ data: null, error: 'Missing id' }, { status: 400 })

  const body = await req.json()

  const { data, error } = await supabase
    .from('tasks')
    .update(body)
    .eq('id', id)
    .select('*, contact:contacts(id, name), lead:leads(id, title)')
    .single()

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null })
}

// DELETE /api/tasks?id=...
export async function DELETE(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ data: null, error: 'Missing id' }, { status: 400 })

  const { error } = await supabase.from('tasks').delete().eq('id', id)

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data: { id }, error: null })
}
