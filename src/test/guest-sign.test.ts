import { describe, expect, it } from "vitest";
import { guestInvitationPath } from "@/lib/guest";
import { isValidGuestSignature, signGuestName } from "@/lib/guest-sign.server";

process.env["GUEST_LINK_SECRET"] = "secreto-de-prueba";

describe("Links personalizados firmados", () => {
  it("acepta la firma correcta y detecta cualquier cambio en el nombre", () => {
    const firma = signGuestName("Esmeralda Payano");

    expect(isValidGuestSignature("Esmeralda Payano", firma)).toBe(true);
    expect(isValidGuestSignature("Otro Nombre", firma)).toBe(false);
    expect(isValidGuestSignature("Esmeralda Payano", "firma-falsa")).toBe(false);
    expect(isValidGuestSignature("Esmeralda Payano", undefined)).toBe(false);
  });

  it("incluye el nombre y la firma en la URL del invitado", () => {
    expect(guestInvitationPath("Esmeralda Payano", "abc123")).toBe(
      "/?invitado=Esmeralda%20Payano&firma=abc123",
    );
  });
});
