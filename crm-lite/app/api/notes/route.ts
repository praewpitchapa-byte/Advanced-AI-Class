import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET /api/notes?contact_id=...
export async function GET(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const contact_id = searchParams.get('contact_id')
  if (!contact_id) return NextResponse.json({ data: null, error: 'Missing contact_id' }, { status: 400 })

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('contact_id', contact_id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null })
}

// POST /api/notes
export async function POST(req: NextRequest) {
  const supabase = createClient()
  const body = await req.json()

  if (!body.contact_id || !body.body) {
    return NextResponse.json({ data: null, error: 'contact_id and body are required' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('notes')
    .insert({ contact_id: body.contact_id, body: body.body })
    .select()
    .single()

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data, error: null }, { status: 201 })
}

// DELETE /api/notes?id=...
export async function DELETE(req: NextRequest) {
  const supabase = createClient()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ data: null, error: 'Missing id' }, { status: 400 })

  const { error } = await supabase.from('notes').delete().eq('id', id)

  if (error) return NextResponse.json({ data: null, error: error.message }, { status: 500 })
  return NextResponse.json({ data: { id }, error: null })
}
