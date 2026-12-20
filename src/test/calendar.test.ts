import { describe, expect, it } from "vitest";
import { calendarFile, calendarLinks } from "@/lib/calendar";

describe("Calendar reminder", () => {
  it("adds January 9 2027 at 4 p.m. Peru time to native calendars", () => {
    expect(calendarFile()).toContain("DTSTART:20270109T210000Z");
  });
  it("uses the same confirmed start time for Google and Outlook", () => {
    expect(new URL(calendarLinks().google).searchParams.get("dates")).toBe("20270109T210000Z/20270109T210000Z");
    expect(new URL(calendarLinks().outlook).searchParams.get("startdt")).toBe("2027-01-09T21:00:00.000Z");
  });
});