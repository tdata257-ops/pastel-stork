import { describe, expect, it } from "vitest";
import { guestInvitationPath, guestNameFromSearch } from "@/lib/guest";

describe("Personalized guest invitations", () => {
  it("reads the guest's full name from the invitation link", () => {
    expect(guestNameFromSearch({ invitado: "  Esmeralda   Payano  " })).toBe("Esmeralda Payano");
  });

  it("creates a separate encoded link for each guest", () => {
    expect(guestInvitationPath("Esmeralda Payano")).toBe("/?invitado=Esmeralda%20Payano");
    expect(guestInvitationPath("José Pérez")).toBe("/?invitado=Jos%C3%A9%20P%C3%A9rez");
  });

  it("keeps the invitation generic when no guest name is supplied", () => {
    expect(guestNameFromSearch({})).toBe("");
    expect(guestInvitationPath("")).toBe("/");
  });
});
