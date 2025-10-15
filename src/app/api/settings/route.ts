import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

function createSupabase() {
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

const DEFAULT_SETTINGS = {
  language: 'pt-BR',
  timezone: 'America/Sao_Paulo',
  date_format: 'DD/MM/AAAA',
  time_format: '24h',
  currency: 'BRL',
}

export async function GET(request: NextRequest) {
  const supabase = createSupabase()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { data, error, status } = await supabase
    .from('user_settings')
    .select('language, timezone, date_format, time_format, currency')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error && status !== 406) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    const { data: inserted, error: insertError } = await supabase
      .from('user_settings')
      .upsert(
        {
          user_id: user.id,
          ...DEFAULT_SETTINGS,
        },
        { onConflict: 'user_id' }
      )
      .select('language, timezone, date_format, time_format, currency')
      .single()

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json(inserted)
  }

  return NextResponse.json(data)
}

export async function PUT(request: NextRequest) {
  const supabase = createSupabase()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const { language, timezone, date_format, time_format, currency } = body as {
    language?: string
    timezone?: string
    date_format?: string
    time_format?: string
    currency?: string
  }

  if (!language || !timezone || !date_format || !time_format || !currency) {
    return NextResponse.json({ error: 'Preencha idioma, fuso horário, formato de data, hora e moeda.' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('user_settings')
    .upsert(
      {
        user_id: user.id,
        language,
        timezone,
        date_format,
        time_format,
        currency,
      },
      { onConflict: 'user_id' }
    )
    .select('language, timezone, date_format, time_format, currency')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
