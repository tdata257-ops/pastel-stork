import { z } from "zod";

export const wishInput = z.object({
  guest_name: z.string().trim().min(2).max(120),
  message: z.string().trim().min(1).max(500),
});
export type PublicWish = { id: string; guest_name: string; message: string; created_at: string };