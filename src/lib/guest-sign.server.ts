// Firma los links personalizados de cada invitado. Solo se importa desde handlers de servidor.
import { createHmac, timingSafeEqual } from "node:crypto";
import { normalizeGuestName } from "@/lib/guest";

function secret(): string {
  const value = process.env["GUEST_LINK_SECRET"];
  if (!value) throw new Error("Falta configurar GUEST_LINK_SECRET");
  return value;
}

export function signGuestName(name: string): string {
  const normalized = normalizeGuestName(name);
  return createHmac("sha256", secret()).update(normalized).digest("base64url").slice(0, 22);
}

export function isValidGuestSignature(name: unknown, signature: unknown): boolean {
  if (typeof signature !== "string" || !signature) return false;
  const normalized = normalizeGuestName(name);
  if (!normalized) return false;
  let expected: string;
  try {
    expected = signGuestName(normalized);
  } catch {
    return false;
  }
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
