import { describe, expect, it } from "vitest";
import { wishInput } from "@/lib/wishes-schema";

describe("Public wishes are independent of private attendance", () => {
  it("accepts a message without attendance or prediction fields", () => {
    expect(wishInput.parse({ guest_name: "Ana", message: "¡Felicidades!", attending: true })).toEqual({ guest_name: "Ana", message: "¡Felicidades!" });
  });
  it("rejects blank messages", () => {
    expect(wishInput.safeParse({ guest_name: "Ana", message: "   " }).success).toBe(false);
  });
});