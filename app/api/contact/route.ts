import { ok, readJson, withErrors, getClientIp } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validations/enquiry";
import { createEnquiry } from "@/services/enquiry.service";

export const POST = withErrors(async (req: Request) => {
  rateLimit(req, "contact", 5, 10 * 60 * 1000);
  const input = contactSchema.parse(await readJson(req));
  await createEnquiry(input, getClientIp(req));
  return ok({ received: true }, 201);
});
