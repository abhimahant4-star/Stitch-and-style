import { Schema, model, models, type Model } from "mongoose";

/** Atomic sequence counters (used for human-friendly student IDs). */
const CounterSchema = new Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

type CounterDoc = { _id: string; seq: number };
const Counter = (models.Counter as Model<CounterDoc>) || model<CounterDoc>("Counter", CounterSchema);

export async function nextSequence(name: string): Promise<number> {
  const doc = await Counter.findByIdAndUpdate(name, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" }).lean();
  return doc!.seq;
}

export default Counter;
