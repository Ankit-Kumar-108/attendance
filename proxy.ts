import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";
import { NextResponse } from "next/server";
import type { Role } from "@/lib/types";
import { ROLE_HOME_ROUTES } from "@/lib/constants";

const { auth } = NextAuth(authConfig);

// Route access control
const ROLE_ROUTE_MAP: Record<string, Role[]> = {
  "/student": ["STUDENT"],
  "/faculty": ["FACULTY", "TG", "HOD"],
  "/tg": ["TG"],
  "/hod": ["HOD"],
  "/admin": ["SUPER_ADMIN"],
};

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  // 1. NextAuth internal API endpoints must NEVER be redirected
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // 2. If authenticated user visits login, redirect to their home portal
  if (pathname === "/login") {
    if (session?.user) {
      const role = (session.user as unknown as { role?: Role }).role;
      if (role && ROLE_HOME_ROUTES[role]) {
        return NextResponse.redirect(new URL(ROLE_HOME_ROUTES[role], req.url));
      }
    }
    return NextResponse.next();
  }

  // 3. Protected routes: Check authentication
  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userRole = session.user.role;
  const isTG = userRole !== "HOD" && (Boolean(session.user.isTG) || userRole === "TG");

  // 4. Check role-based route permissions
  for (const [routePrefix, allowedRoles] of Object.entries(ROLE_ROUTE_MAP)) {
    if (pathname.startsWith(routePrefix)) {
      const hasTgAccess = routePrefix === "/tg" && isTG && (userRole === "FACULTY" || userRole === "TG");
      if (userRole && !allowedRoles.includes(userRole) && !hasTgAccess) {
        const homeRoute = ROLE_HOME_ROUTES[userRole] || "/login";
        return NextResponse.redirect(new URL(homeRoute, req.url));
      }
      break;
    }
  }

  // 5. Root redirect
  if (pathname === "/") {
    const homeRoute = (userRole && ROLE_HOME_ROUTES[userRole]) || "/login";
    return NextResponse.redirect(new URL(homeRoute, req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};
