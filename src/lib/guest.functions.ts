import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const verifyGuestLink = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z.object({ name: z.string().max(200), signature: z.string().max(200).optional() }).parse(input),
  )
  .handler(async ({ data }) => {
    const { isValidGuestSignature } = await import("@/lib/guest-sign.server");
    return isValidGuestSignature(data.name, data.signature);
  });
