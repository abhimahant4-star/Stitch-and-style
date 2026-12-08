import "server-only";
import { cache } from "react";
import { connectDB } from "@/lib/db";
import WebsiteSettings from "@/models/WebsiteSettings";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { serialize } from "@/lib/serialize";
import type { SiteSettings } from "@/types";
import type { SettingsInput } from "@/lib/validations/settings";

/** Reads the singleton settings document, creating it from defaults on first run. Deduped per request. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  await connectDB();
  const doc = await WebsiteSettings.findOneAndUpdate(
    { key: "site" },
    { $setOnInsert: { key: "site", ...DEFAULT_SETTINGS } },
    { upsert: true, returnDocument: "after", lean: true },
  );
  const { id: _id, key: _key, createdAt: _c, updatedAt: _u, ...rest } = serialize<SiteSettings & Record<string, unknown>>(doc);
  return { ...DEFAULT_SETTINGS, ...rest } as SiteSettings;
});

/** Settings for public pages: falls back to defaults if the database is unreachable so the site still renders. */
export async function getPublicSettings(): Promise<SiteSettings> {
  try {
    return await getSettings();
  } catch (err) {
    console.error("[settings] Falling back to defaults:", (err as Error).message);
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(input: SettingsInput): Promise<SiteSettings> {
  await connectDB();
  await WebsiteSettings.findOneAndUpdate({ key: "site" }, { $set: input }, { upsert: true, runValidators: true });
  const doc = await WebsiteSettings.findOne({ key: "site" }).lean();
  const { id: _id, key: _key, createdAt: _c, updatedAt: _u, ...rest } = serialize<SiteSettings & Record<string, unknown>>(doc);
  return rest as SiteSettings;
}
