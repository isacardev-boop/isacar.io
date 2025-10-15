import { cookies } from 'next/headers'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

function createSupabaseClient() {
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

const DEFAULT_NOTIFICATION_SETTINGS = {
  email_notifications: true,
  push_notifications: true,
  sound_enabled: true,
  notifications_muted: false,
  muted_until: null as string | null,
  mute_duration_minutes: null as number | null,
}

type NotificationSettings = typeof DEFAULT_NOTIFICATION_SETTINGS

type UpdatePayload = {
  email_notifications?: boolean
  push_notifications?: boolean
  sound_enabled?: boolean
  notifications_muted?: boolean
  mute_duration_minutes?: number | null
}

function computeMutedUntil(
  notificationsMuted: boolean,
  muteDurationMinutes: number | null | undefined
) {
  if (!notificationsMuted) return { muted_until: null, mute_duration_minutes: null }
  const minutes = muteDurationMinutes ?? 60
  const duration = Number.isFinite(minutes) ? minutes : 60
  const target = new Date(Date.now() + duration * 60_000)
  return {
    muted_until: target.toISOString(),
    mute_duration_minutes: duration,
  }
}

export async function GET() {
  const supabase = createSupabaseClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { data, error, status } = await supabase
    .from('notification_settings')
    .select(
      'email_notifications, push_notifications, sound_enabled, notifications_muted, muted_until, mute_duration_minutes'
    )
    .eq('user_id', user.id)
    .maybeSingle()

  if (error && status !== 406) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!data) {
    const { muted_until, mute_duration_minutes } = computeMutedUntil(
      DEFAULT_NOTIFICATION_SETTINGS.notifications_muted,
      DEFAULT_NOTIFICATION_SETTINGS.mute_duration_minutes
    )

    const { data: inserted, error: insertError } = await supabase
      .from('notification_settings')
      .upsert(
        {
          user_id: user.id,
          ...DEFAULT_NOTIFICATION_SETTINGS,
          muted_until,
          mute_duration_minutes,
        },
        { onConflict: 'user_id' }
      )
      .select(
        'email_notifications, push_notifications, sound_enabled, notifications_muted, muted_until, mute_duration_minutes'
      )
      .single()

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json(inserted)
  }

  return NextResponse.json(data)
}

export async function PUT(request: NextRequest) {
  const supabase = createSupabaseClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const body = (await request.json().catch(() => null)) as UpdatePayload | null

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const payload: NotificationSettings = {
    ...DEFAULT_NOTIFICATION_SETTINGS,
    ...body,
  }

  const mutedInfo = computeMutedUntil(
    payload.notifications_muted,
    body.mute_duration_minutes ?? payload.mute_duration_minutes
  )

  const { data, error } = await supabase
    .from('notification_settings')
    .upsert(
      {
        user_id: user.id,
        ...payload,
        ...mutedInfo,
      },
      { onConflict: 'user_id' }
    )
    .select(
      'email_notifications, push_notifications, sound_enabled, notifications_muted, muted_until, mute_duration_minutes'
    )
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}
