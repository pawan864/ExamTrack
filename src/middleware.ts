import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { decrypt } from "@/lib/auth"

const protectedRoutes = ["/exams", "/results", "/planner", "/syllabus", "/performance", "/mock-tests", "/resources", "/time-tracker", "/flashcards", "/goals", "/notes", "/analytics", "/groups", "/achievements", "/reminders", "/bookmarks", "/messages", "/support", "/dashboard", "/admin", "/faculty", "/profile"]
const publicRoutes = ["/login", "/register"]

export async function middleware(request: NextRequest) {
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

  const isAuthenticated = !!session?.userId

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.nextUrl))
  }

  if (isPublicRoute && isAuthenticated) {
    let target = "/dashboard";
    if (session?.role === "admin") target = "/admin";
    if (session?.role === "faculty") target = "/faculty";
    return NextResponse.redirect(new URL(target, request.nextUrl))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}

