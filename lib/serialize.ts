/** Converts Mongoose lean documents (ObjectId, Date) into plain JSON-safe objects with `id`. */
export function serialize<T>(doc: unknown): T {
  return JSON.parse(
    JSON.stringify(doc, (key, value) => {
      if (key === "__v") return undefined;
      return value;
    }),
    (key, value) => {
      if (value && typeof value === "object" && !Array.isArray(value) && "_id" in value) {
        const { _id, ...rest } = value as Record<string, unknown>;
        return { id: String(_id), ...rest };
      }
      return value;
    },
  ) as T;
}
