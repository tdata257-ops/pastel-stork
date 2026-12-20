import { CalendarPlus, ChevronDown, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { EVENT } from "@/config/event";
import { calendarFile, calendarLinks } from "@/lib/calendar";

export function CalendarReminder() {
  const links = calendarLinks();
  const download = () => {
    const url = URL.createObjectURL(new Blob([calendarFile()], { type: "text/calendar;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "revelacion-karolhay-julian.ics";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <div className="mt-8 text-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="h-auto max-w-full gap-3 rounded-full bg-reveal-gradient px-6 py-4 text-base font-medium text-primary-foreground shadow-soft">
            <CalendarPlus /> {EVENT.calendarLabel} <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="min-w-64">
          <DropdownMenuItem asChild><a href={links.google} target="_blank" rel="noreferrer"><CalendarPlus />{EVENT.calendarOptions.google}</a></DropdownMenuItem>
          <DropdownMenuItem asChild><a href={links.outlook} target="_blank" rel="noreferrer"><CalendarPlus />{EVENT.calendarOptions.outlook}</a></DropdownMenuItem>
          <DropdownMenuItem onSelect={download}><Download />{EVENT.calendarOptions.apple}</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}