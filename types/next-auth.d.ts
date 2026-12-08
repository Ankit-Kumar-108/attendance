import type { DefaultSession } from "next-auth";
import type { Role } from "@/lib/types";

declare module "next-auth" {
  interface User {
    role: Role;
    profileId?: string;
    isTG?: boolean;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      profileId?: string;
      isTG?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
    profileId?: string;
    isTG?: boolean;
  }
}
