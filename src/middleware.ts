import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decrypt } from "@/lib/auth"

const protectedRoutes = ["/exams", "/results", "/planner", "/syllabus", "/performance", "/mock-tests", "/resources", "/time-tracker", "/flashcards", "/goals", "/notes", "/analytics", "/groups", "/achievements", "/reminders", "/bookmarks", "/messages", "/support", "/dashboard", "/admin", "/faculty"]
const publicRoutes = ["/login", "/register"]

export default clerkMiddleware(async (auth, request) => {
  const path = request.nextUrl.pathname
  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route) && !publicRoutes.includes(path))
  const isPublicRoute = publicRoutes.includes(path)

  const cookie = request.cookies.get("session")?.value
  
  let session = null
  if (cookie) {
    try {
      session = await decrypt(cookie)
    } catch (e) {
      // Invalid token
    }
  }

  // Check Clerk auth
  const { userId: clerkUserId } = await auth();

  const isAuthenticated = !!session?.userId || !!clerkUserId;

  console.log(`[Middleware] Path: ${path}, isProtected: ${isProtectedRoute}, isPublic: ${isPublicRoute}, isAuthenticated: ${isAuthenticated}`);

  if (isProtectedRoute && !isAuthenticated) {
    console.log(`[Middleware] Redirecting ${path} to /login`);
    return NextResponse.redirect(new URL("/login", request.nextUrl))
  }

  if (isPublicRoute && isAuthenticated) {
    let target = "/dashboard";
    if (session?.role === "admin") target = "/admin";
    if (session?.role === "faculty") target = "/faculty";
    console.log(`[Middleware] Redirecting ${path} to ${target}`);
    return NextResponse.redirect(new URL(target, request.nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}

