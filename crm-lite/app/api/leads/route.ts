import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/leads — list all leads with contact info joined
export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const stage = searchParams.get('stage')
  const contact_id = searchParams.get('contact_id')

  let query = supabase
    .from('leads')
    .select('*, contact:contacts(id, name, email, company)')
    .order('created_at', { ascending: false })

  if (stage) query = query.eq('stage', stage)
  if (contact_id) query = query.eq('contact_id', contact_id)

  const { data, error } = await query

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null })
}

// POST /api/leads — create a new lead
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const body = await req.json()

  const { data, error } = await supabase
    .from('leads')
    .insert({
      contact_id: body.contact_id || null,
      title: body.title,
      stage: body.stage || 'new',
      value: body.value || null,
      notes: body.notes || null,
    })
    .select('*, contact:contacts(id, name, email, company)')
    .single()

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null }, { status: 201 })
}

// PATCH /api/leads?id=... — update a lead (including stage change)
export async function PATCH(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ data: null, error: 'Missing id' }, { status: 400 })

  const body = await req.json()

  const { data, error } = await supabase
    .from('leads')
    .update(body)
    .eq('id', id)
    .select('*, contact:contacts(id, name, email, company)')
    .single()

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null })
}

// DELETE /api/leads?id=...
export async function DELETE(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ data: null, error: 'Missing id' }, { status: 400 })

  const { error } = await supabase.from('leads').delete().eq('id', id)

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data: { id }, error: null })
}
