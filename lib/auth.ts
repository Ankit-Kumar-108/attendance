import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import prisma from "@/lib/prisma";
import type { Role } from "@/lib/types";
import { MOCK_USERS } from "@/lib/mock-data";
import { authConfig } from "@/auth.config";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials): Promise<any> {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = (credentials.email as string).trim().toLowerCase();
        const password = credentials.password as string;

        // 1. Try DB lookup if connected
        try {
          const user = await prisma.user.findUnique({
            where: { email },
            include: {
              studentProfile: true,
              facultyProfile: {
                include: {
                  tgAssignments: {
                    where: { isActive: true },
                    take: 1,
                    select: { id: true },
                  },
                },
              },
            },
          });

          if (user && user.isActive) {
            const isPasswordValid = await compare(password, user.password);
            if (isPasswordValid) {
              let profileId: string | undefined;
              let isTG = user.role === "TG";

              if (user.role === "STUDENT" && user.studentProfile) {
                profileId = user.studentProfile.id;
              } else if (
                (user.role === "FACULTY" || user.role === "TG" || user.role === "HOD") &&
                user.facultyProfile
              ) {
                profileId = user.facultyProfile.id;
                if (user.role === "FACULTY" || user.role === "TG") {
                  isTG = isTG || user.facultyProfile.tgAssignments.length > 0;
                }
              }

              return {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role as Role,
                profileId,
                isTG,
              };
            }
          }
        } catch (err) {
          console.error("Auth DB error:", err);
          // DB might be uninitialized in development, fall through to mock
        }

        // 2. Mock user fallback for MVP interface demo
        if (process.env.NODE_ENV === "development" && password === "password123") {
          const mockMatch = Object.values(MOCK_USERS).find(
            (u) => u.email.toLowerCase() === email
          );
          if (mockMatch) {
            return {
              id: mockMatch.id,
              email: mockMatch.email,
              name: mockMatch.name,
              role: mockMatch.role,
              profileId: mockMatch.id,
              isTG: mockMatch.role === "TG",
            };
          }
        }

        return null;
      },
    }),
  ],
});
