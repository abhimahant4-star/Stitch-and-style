import { randomInt } from "node:crypto";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion

export function randomCode(length = 6) {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

/** e.g. SSA-CERT-2026-7KQ4XM */
export function makeCertificateId() {
  return `SSA-CERT-${new Date().getFullYear()}-${randomCode(6)}`;
}

/** e.g. SSA-MS-2026-P9X3RT */
export function makeMarksheetId() {
  return `SSA-MS-${new Date().getFullYear()}-${randomCode(6)}`;
}
