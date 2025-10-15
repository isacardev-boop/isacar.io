import { NextResponse, type NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

function getSupabase() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    }
  )
}

function getTableByType(type: string) {
  if (type === 'notification') return 'notification_templates'
  if (type === 'promo' || type === 'announcement') return 'workspace_promos'
  return null
}

async function requireAdmin() {
  const supabase = getSupabase()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user?.email) return { ok: false as const, email: null }
  const isAdmin = user.email === 'isacar.dev@gmail.com'
  return { ok: isAdmin, email: user.email }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabase()
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') ?? 'notification'
    const active = searchParams.get('active')

    const table = getTableByType(type)
    if (!table) return NextResponse.json({ error: 'Tipo inválido.' }, { status: 400 })

    let query = supabase
      .from(table)
      .select('id, title, content_html, is_active, created_at, updated_at')
      .order('created_at', { ascending: false })

    if (active === 'true') {
      query = query.eq('is_active', true)
    }

    const { data, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ items: data ?? [], type })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar templates.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin()
    if (!admin.ok) return NextResponse.json({ error: 'Não autorizado.' }, { status: 403 })

    const supabase = getSupabase()
    const body = (await request.json().catch(() => null)) as
      | { type?: string; title?: string; content_html?: string; is_active?: boolean }
      | null

    if (!body || !body.type || !body.title || !body.content_html) {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
    }

    const table = getTableByType(body.type)
    if (!table) return NextResponse.json({ error: 'Tipo inválido.' }, { status: 400 })

    const { data, error } = await supabase
      .from(table)
      .insert({
        title: body.title,
        content_html: body.content_html,
        is_active: body.is_active ?? true,
      })
      .select('id, title, content_html, is_active, created_at, updated_at')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ item: data })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar template.' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await requireAdmin()
    if (!admin.ok) return NextResponse.json({ error: 'Não autorizado.' }, { status: 403 })

    const supabase = getSupabase()
    const body = (await request.json().catch(() => null)) as
      | { type?: string; id?: string; title?: string; content_html?: string; is_active?: boolean }
      | null

    if (!body?.type || !body?.id) {
      return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
    }

    const table = getTableByType(body.type)
    if (!table) return NextResponse.json({ error: 'Tipo inválido.' }, { status: 400 })

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (typeof body.title === 'string') updates.title = body.title
    if (typeof body.content_html === 'string') updates.content_html = body.content_html
    if (typeof body.is_active === 'boolean') updates.is_active = body.is_active

    const { data, error } = await supabase
      .from(table)
      .update(updates)
      .eq('id', body.id)
      .select('id, title, content_html, is_active, created_at, updated_at')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ item: data })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar template.' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdmin()
    if (!admin.ok) return NextResponse.json({ error: 'Não autorizado.' }, { status: 403 })

    const supabase = getSupabase()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const type = searchParams.get('type')

    if (!id || !type) return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 })
    const table = getTableByType(type)
    if (!table) return NextResponse.json({ error: 'Tipo inválido.' }, { status: 400 })

    const { error } = await supabase.from(table).delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao remover template.' }, { status: 500 })
  }
}
