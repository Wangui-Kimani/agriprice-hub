// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Create a response object
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value)
            response = NextResponse.next({
              request,
            })
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  // Refresh session if expired
  const { data: { user }, error } = await supabase.auth.getUser()

  // Protected routes
  const protectedRoutes = [
    '/dashboard', 
    '/profile', 
    '/settings',
    '/officerdashboard',
    '/price-submission',
    '/market-reports',
    '/price-management',
    '/agrodealer-dashboard',
    '/agrodealer/inventory',
    '/agrodealer/shops',
    '/agrodealer/profile',
    '/farmer/dashboard',
    '/farmer/market-trends',
    '/farmer/suppliers',
    '/farmer/alerts'
  ]
  
  // API protected routes
  const apiProtectedRoutes = [
    '/api/officer',
    '/api/farmer',
    '/api/agrodealer'
  ]

  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  ) || apiProtectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  // Auth routes
  const authRoutes = ['/login', '/signup']
  const isAuthRoute = authRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  if (isProtectedRoute && !user) {
    // Redirect to login if trying to access protected route without auth
    const redirectUrl = new URL('/login', request.url)
    redirectUrl.searchParams.set('redirectTo', request.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  if (isAuthRoute && user) {
    // Redirect based on user role
    if (user.role === 'officer') {
      return NextResponse.redirect(new URL('/officerdashboard', request.url))
    } else if (user.role === 'farmer') {
      return NextResponse.redirect(new URL('/farmer/dashboard', request.url))
    } else if (user.role === 'dealer') {
      return NextResponse.redirect(new URL('/agrodealer-dashboard', request.url))
    } else {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}