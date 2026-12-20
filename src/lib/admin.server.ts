// Validación del token de administrador. Solo se importa desde handlers de servidor.
import { timingSafeEqual } from "node:crypto";

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function isAdminToken(token: unknown): boolean {
  const expected = process.env["ADMIN_TOKEN"];
  if (!expected || typeof token !== "string" || !token) return false;
  return safeEqual(token, expected);
}

export function assertAdminToken(token: unknown): void {
  if (!isAdminToken(token)) throw new Error("No autorizado");
}
