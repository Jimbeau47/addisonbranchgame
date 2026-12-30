import React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Award, CalendarClock, History, ClipboardList, FileText, ScrollText, BookOpen, Map, XCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

// The crew's paperwork, gathered under one tab: the printed time table, the
// dispatcher's train orders, the waybills for the cars in the train, the track
// maps of the six stations, and the operating manual that explains the work and the rules behind it.
export default function DocumentsMenu({ onTimetable, onTrainOrders, onWaybills, onRulebook, onScorecard, onPastScorecards, onStationMaps, onAbandon, orderCount = 0 }) {
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-10 tablet:h-12 text-[16px]">
          <FileText className="h-4 w-4" /> Documents
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 border-white/10 bg-neutral-900 text-neutral-100">
        <DropdownMenuLabel className="font-serif text-[14px] uppercase tracking-[0.16em] text-neutral-400">
          Addison Branch
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem onSelect={onTimetable} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <CalendarClock className="mr-2 h-5 w-5" /> Timetable
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onTrainOrders} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <ScrollText className="mr-2 h-5 w-5" /> Train orders
          {orderCount > 0 && (
            <span className="ml-auto rounded-sm border border-white/20 px-1 text-[14px] tabular-nums text-neutral-300">
              {orderCount}
            </span>
          )}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onWaybills} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <ClipboardList className="mr-2 h-5 w-5" /> Waybills
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onScorecard} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <Award className="mr-2 h-5 w-5" /> Scorecard
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onPastScorecards} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <History className="mr-2 h-5 w-5" /> Past scorecards
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onRulebook} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <BookOpen className="mr-2 h-5 w-5" /> Rulebook
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onStationMaps} className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white">
          <Map className="mr-2 h-5 w-5" /> Station maps
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/10" />
        <DropdownMenuItem
          onSelect={() => navigate("/manual")}
          className="cursor-pointer tablet:py-2.5 text-lg focus:bg-white/10 focus:text-white"
        >
          <BookOpen className="mr-2 h-5 w-5" /> Operating manual
        </DropdownMenuItem>
        {onAbandon && (
          <>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem onSelect={onAbandon} className="cursor-pointer tablet:py-2.5 text-lg text-red-300 focus:bg-red-900/40 focus:text-red-100">
              <XCircle className="mr-2 h-5 w-5" /> Abandon this run
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}