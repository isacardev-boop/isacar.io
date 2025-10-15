import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

const PUBLIC_ROUTES = new Set<string>(['/login', '/auth/callback'])

function hasSupabaseConfig() {
  return (
    !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}

function isPublicPath(pathname: string) {
  if (PUBLIC_ROUTES.has(pathname)) {
    return true
  }
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname.endsWith('.ico')
  ) {
    return true
  }
  return false
}

function buildRedirectUrl(req: NextRequest, pathname: string) {
  const redirectUrl = req.nextUrl.clone()
  redirectUrl.pathname = pathname
  redirectUrl.searchParams.delete('error')
  redirectUrl.searchParams.delete('success')
  return redirectUrl
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname
  const isPublic = isPublicPath(pathname)
  const isAuthRoute = pathname === '/login'

  if (!hasSupabaseConfig()) {
    if (!isPublic) {
      const redirectUrl = buildRedirectUrl(req, '/login')
      if (pathname !== '/login') {
        const destination = `${pathname}${req.nextUrl.search}`
        redirectUrl.searchParams.set('redirect', destination)
      }
      return NextResponse.redirect(redirectUrl)
    }

    return NextResponse.next()
  }

  let supabaseResponse = NextResponse.next({
    request: req,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
    {
      cookies: {
        getAll() {
          return req.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            req.cookies.set(name, value)
            supabaseResponse.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session && !isPublic) {
    const redirectUrl = buildRedirectUrl(req, '/login')
    if (pathname !== '/login') {
      const destination = `${pathname}${req.nextUrl.search}`
      redirectUrl.searchParams.set('redirect', destination)
    }
    return NextResponse.redirect(redirectUrl)
  }

  if (session && isAuthRoute) {
    const redirectUrl = buildRedirectUrl(req, '/dashboard')
    return NextResponse.redirect(redirectUrl)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/(.*)'],
}
