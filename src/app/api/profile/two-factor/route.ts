import { NextResponse, type NextRequest } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { authenticator } from 'otplib'
import QRCode from 'qrcode'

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
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const appName = 'isacar.io'
  const secret = authenticator.generateSecret()
  const otpauth = authenticator.keyuri(user.email ?? '', appName, secret)
  const qrCode = await QRCode.toDataURL(otpauth)

  return NextResponse.json({ secret, otpauth, qrCode })
}

export async function POST(request: NextRequest) {
  const supabase = getSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)

  if (!body) {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const { secret, token } = body as { secret?: string; token?: string }

  if (!secret || !token) {
    return NextResponse.json({ error: 'Secret ou token ausente.' }, { status: 400 })
  }

  const isValid = authenticator.verify({ token, secret })

  if (!isValid) {
    return NextResponse.json({ error: 'Token inválido.' }, { status: 400 })
  }

  const { error } = await supabase
    .from('profiles')
    .update({ two_factor_enabled: true, two_factor_secret: secret })
    .eq('id', user.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

export async function DELETE(request: NextRequest) {
  const supabase = getSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 })
  }

  const { error } = await supabase
    .from('profiles')
    .update({ two_factor_enabled: false, two_factor_secret: null })
    .eq('id', user.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  await supabase
    .from('two_factor_backup_codes')
    .delete()
    .eq('user_id', user.id)

  return NextResponse.json({ success: true })
}
