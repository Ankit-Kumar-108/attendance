import { NextResponse } from "next/server";
import { auth } from "./auth";
import { Role } from "./types";

export async function requireRole(...allowedRoles: Role[]) {
  const session = await auth();

  if (!session?.user?.id) {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorised" }, { status: 401 }),
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(session.user.role)) {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };  
}
return { session, error: null };
}
