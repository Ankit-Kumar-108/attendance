import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/types";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
  },
  secret:
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "attend-ease-super-secret-jwt-key-2026-production-ready",
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as unknown as { role: Role }).role;
        token.profileId = (user as unknown as { profileId?: string }).profileId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || (token.sub as string);
        (session.user as unknown as { role: Role }).role = token.role as Role;
        (session.user as unknown as { profileId?: string }).profileId = token.profileId as string | undefined;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;

      // Public routes
      if (pathname === "/login" || pathname.startsWith("/api/auth")) {
        return true;
      }

      // Require login for protected routes
      return isLoggedIn;
    },
  },
  providers: [], // Providers added in lib/auth.ts
};
