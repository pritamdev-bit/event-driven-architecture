import { clerkMiddleware, clerkClient, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

const isPublicRoutes = createRouteMatcher(['/', '/sign-in', '/sign-up', '/api/webhook/register']);

export default clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();
  const { users } = await clerkClient()
  
  // Redirect to the sign-in page if the user is not signed in
  if (!userId && !isPublicRoutes(req)) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }
  
  try {
    const user = await users.getUser(`${userId}`);
    const role = user.publicMetadata.role;
    if (userId) {
      // Redirect to the dashboard if the user is signed in based on their role
      if (isPublicRoutes(req)) {
        return NextResponse.redirect(new URL(role === "admin" ? "/admin/dashboard" : "/dashboard", req.url));
      }

      // Redirect to the admin dashboard if the user is signed in as an admin
      if (role !== 'admin' && req.nextUrl.pathname.startsWith('/admin')) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }

      // Redirect to the user dashboard if the user is signed in as a user
      if (role === 'admin' && req.nextUrl.pathname === '/dashboard') {
        return NextResponse.redirect(new URL('/admin/dashboard', req.url));
      }
    }
  } catch (error) {
    console.error("Error fetching user data from Clerk:", error);
    // return NextResponse.redirect(new URL("/", req.url))
  }


})

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}