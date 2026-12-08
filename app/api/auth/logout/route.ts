import { ok, withErrors } from "@/lib/api";
import { clearSessionCookie } from "@/lib/auth";

export const POST = withErrors(async () => {
  await clearSessionCookie();
  return ok({ loggedOut: true });
});
