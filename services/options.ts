import "server-only";
import { getSettings } from "./settings.service";
import { listCourseNames } from "./student.service";

/** Course names from website settings plus any already used on student records. */
export async function getCourseOptions(): Promise<string[]> {
  const [settings, existing] = await Promise.all([getSettings(), listCourseNames()]);
  return Array.from(new Set([...settings.courses.map((c) => c.title), ...existing])).sort();
}
