import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { buildXlsx } from "@/lib/xlsx";
import { guestInvitationPath } from "@/lib/guest";

const tokenInput = z.object({ token: z.string().min(1).max(200) });

export const isAdminTokenValid = createServerFn({ method: "POST" })
  .validator((input: unknown) => tokenInput.parse(input))
  .handler(async ({ data }) => {
    const { isAdminToken } = await import("@/lib/admin.server");
    return isAdminToken(data.token);
  });

export const downloadRsvpReport = createServerFn({ method: "POST" })
  .validator((input: unknown) => tokenInput.parse(input))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { listRsvps } = await import("@/lib/rsvp-report.server");
    const rows = await listRsvps();
    const workbook = buildXlsx(
      ["Nombre", "Asiste", "Acompañantes", "Predicción", "Mensaje", "Fecha"],
      rows.map((row) => [
        row.full_name,
        row.attending ? "Sí" : "No",
        row.companions,
        row.prediction === "nino" ? "Niño" : row.prediction === "nina" ? "Niña" : "",
        row.message ?? "",
        new Date(row.created_at).toISOString(),
      ]),
      "Confirmaciones",
    );
    return { filename: "confirmaciones-revelacion.xlsx", content: workbook.toString("base64") };
  });

export const clearTestWishes = createServerFn({ method: "POST" })
  .validator((input: unknown) => tokenInput.parse(input))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { clearGuestWishes } = await import("@/lib/rsvp-report.server");
    await clearGuestWishes();
    return { success: true };
  });

export const generateGuestLinks = createServerFn({ method: "POST" })
  .validator((input: unknown) =>
    z
      .object({ token: z.string().min(1).max(200), names: z.array(z.string()).max(1000) })
      .parse(input),
  )
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { signGuestName } = await import("@/lib/guest-sign.server");
    const links = data.names
      .map((name) => name.trim())
      .filter(Boolean)
      .map((name) => ({ name, path: guestInvitationPath(name, signGuestName(name)) }));
    return { links };
  });

export const getAdminSummary = createServerFn({ method: "POST" })
  .validator((input: unknown) => tokenInput.parse(input))
  .handler(async ({ data }) => {
    const { assertAdminToken } = await import("@/lib/admin.server");
    assertAdminToken(data.token);
    const { listRsvps } = await import("@/lib/rsvp-report.server");
    return { rows: await listRsvps() };
  });
