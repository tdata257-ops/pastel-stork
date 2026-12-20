import { createServerFn } from "@tanstack/react-start";
import { wishInput } from "@/lib/wishes-schema";

export const listWishes = createServerFn({ method: "GET" }).handler(async () => {
  const { wishesClient } = await import("@/lib/wishes.server");
  const { data, error } = await wishesClient().from("guest_wishes").select("id, guest_name, message, created_at").order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load public wishes");
  return data ?? [];
});

export const publishWish = createServerFn({ method: "POST" })
  .validator((input: unknown) => wishInput.parse(input))
  .handler(async ({ data }) => {
    const { wishesClient } = await import("@/lib/wishes.server");
    const { error } = await wishesClient().from("guest_wishes").insert(data);
    if (error) throw new Error("Unable to publish wish");
    return { success: true };
  });