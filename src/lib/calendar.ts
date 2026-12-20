import { EVENT } from "@/config/event";

const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
export const calendarStart = () => new Date(EVENT.dateISO).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function calendarFile(now = new Date()) {
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitation//Celebration//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:gender-reveal-${calendarStart()}@invitation`,
    `DTSTAMP:${now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
    `DTSTART:${calendarStart()}`, `SUMMARY:${escape(EVENT.calendarTitle)}`,
    `DESCRIPTION:${escape(EVENT.calendarDescription)}`,
    `LOCATION:${escape(`${EVENT.venue}, ${EVENT.address}`)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${escape(EVENT.calendarTitle)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function calendarLinks() {
  const google = new URLSearchParams({ action: "TEMPLATE", text: EVENT.calendarTitle, dates: `${calendarStart()}/${calendarStart()}`, details: EVENT.calendarDescription, location: `${EVENT.venue}, ${EVENT.address}` });
  const outlook = new URLSearchParams({ path: "/calendar/action/compose", rru: "addevent", subject: EVENT.calendarTitle, startdt: new Date(EVENT.dateISO).toISOString(), body: EVENT.calendarDescription, location: `${EVENT.venue}, ${EVENT.address}` });
  return { google: `https://calendar.google.com/calendar/render?${google}`, outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${outlook}` };
}