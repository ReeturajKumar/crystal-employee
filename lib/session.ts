import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSessionToken, SESSION_COOKIE } from "@/lib/session-token";
import type { Role } from "@/lib/users";

/** Guards a page or action: returns the signed-in user, or redirects if the role is wrong. */
export async function requireUser(role: Role) {
  const cookieStore = await cookies();
  await io(); // The expiry check reads the current time, so run it per request.
  const user = readSessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  if (!user) redirect("/login");
  if (user.role !== role) redirect(`/${user.role}`);

  return user;
}
