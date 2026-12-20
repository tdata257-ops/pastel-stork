import { describe, expect, it } from "vitest";
import { EVENT } from "@/config/event";

describe("Confirmed celebration details", () => {
  it("uses the confirmed spelling of the parents' names", () => {
    expect(EVENT.parents).toBe("Karolhay y Julián");
  });
  it("starts on January 9, 2027 at 4 p.m. Peru time", () => {
    expect(new Date(EVENT.dateISO).toISOString()).toBe("2027-01-09T21:00:00.000Z");
  });
  it("uses the confirmed Yape number", () => {
    expect(EVENT.yapeNumber).toBe("918424830");
  });
  it("keeps the WhatsApp number unchanged", () => {
    expect(EVENT.whatsapp).toBe("51934621746");
  });
});