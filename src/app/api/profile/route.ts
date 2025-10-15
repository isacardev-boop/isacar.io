import { NextResponse, type NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

function getSupabaseClient() {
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

export async function GET(request: NextRequest) {
  const supabase = getSupabaseClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select(
      'name, role, avatar_url, status_message, status_emoji, is_online, two_factor_enabled, created_at'
    )
    .eq('id', user.id)
    .single()

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 })
  }

  const { data: settings } = await supabase
    .from('user_settings')
    .select('theme, language, timezone')
    .eq('user_id', user.id)
    .single()

  return NextResponse.json({
    id: user.id,
    email: user.email,
    profile,
    settings,
  })
}

export async function PUT(request: NextRequest) {
  const supabase = getSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const contentType = request.headers.get('content-type') ?? ''

  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData()
    const name = String(formData.get('name') ?? '').trim()
    const avatarFile = formData.get('avatar') as File | null

    const updates: Record<string, unknown> = {}

    if (name) {
      updates.name = name
    }

    if (avatarFile && avatarFile.size > 0) {
      const arrayBuffer = await avatarFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const fileExt = avatarFile.name?.split('.').pop()?.toLowerCase() ?? 'png'
      const filePath = `${user.id}/${Date.now()}.${fileExt}`

      const { data: existingProfile } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('id', user.id)
        .single()

      if (existingProfile?.avatar_url) {
        const currentPath = existingProfile.avatar_url.split(
          '/storage/v1/object/public/avatars/'
        )[1]
        if (currentPath) {
          await supabase.storage.from('avatars').remove([currentPath])
        }
      }

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, buffer, {
          contentType: avatarFile.type || 'image/png',
          upsert: true,
        })

      if (uploadError) {
        return NextResponse.json({ error: uploadError.message }, { status: 500 })
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from('avatars').getPublicUrl(filePath)

      updates.avatar_url = publicUrl
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'Nenhum dado para atualizar.' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select('name, avatar_url, two_factor_enabled')
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      profile: data,
    })
  }

  const body = await request.json().catch(() => null)

  if (!body || typeof body.name !== 'string') {
    return NextResponse.json({ error: 'Nome inválido.' }, { status: 400 })
  }

  const name = body.name.trim()

  if (!name) {
    return NextResponse.json({ error: 'Nome não pode ser vazio.' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ name })
    .eq('id', user.id)
    .select('name, avatar_url, two_factor_enabled')
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ profile: data })
}
