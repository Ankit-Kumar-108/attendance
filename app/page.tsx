import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import type { Role } from "@/lib/types";
import { ROLE_HOME_ROUTES } from "@/lib/constants";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as unknown as { role?: Role })?.role;
  const target = (role && ROLE_HOME_ROUTES[role]) || "/student";
  redirect(target);
}
