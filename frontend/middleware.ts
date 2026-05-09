import { NextResponse, type NextRequest } from 'next/server'

const ROLE_COOKIE = 'x-auth-role'

export function middleware(request: NextRequest) {
  const role = request.cookies.get(ROLE_COOKIE)?.value
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/account')) {
    if (!role) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  if (pathname.startsWith('/admin')) {
    if (!role) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
}
