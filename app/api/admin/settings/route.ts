import { revalidatePath } from "next/cache";
import { ok, readJson, withErrors } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validations/settings";
import { getSettings, updateSettings } from "@/services/settings.service";

export const GET = withErrors(async () => {
  await requireAdmin();
  return ok(await getSettings());
});

export const PUT = withErrors(async (req: Request) => {
  await requireAdmin();
  const input = settingsSchema.parse(await readJson(req));
  const settings = await updateSettings(input);
  revalidatePath("/", "layout");
  return ok(settings);
});
