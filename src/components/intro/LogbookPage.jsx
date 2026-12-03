import React, { useEffect, useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { OPENING_MEDIA } from "@/data/introMedia";
import { rankForPlays } from "@/data/ranks";
import { ChevronDown } from "lucide-react";
import useGamepadNav from "@/hooks/useGamepadNav";

const STORAGE_KEY = "addison_branch_logbook";

function readLogbook() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLogbook(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors so the engineer can still enter the cab.
  }
}

const dateOf = (d) => d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const timeOf = (d) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// The station logbook at Leicester Junction. Every run gets its own page: the
// crew member writes their name, the date and time are already entered, and the
// score line stays open for the system to fill in when the run is finished.
export default function LogbookPage({ onSigned }) {
  const [now] = useState(() => new Date());
  const [name, setName] = useState("");
  const [position, setPosition] = useState("Section Hand");
  const [top, setTop] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [names, setNames] = useState([]);
  const [listOpen, setListOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [step, setStep] = useState("name");
  const formRef = useRef(null);

  useEffect(() => {
    const entries = readLogbook();
    if (entries.length) {
      const latest = entries[entries.length - 1];
      if (latest?.name) setName((n) => n || latest.name);
      setPosition(rankForPlays(entries.length));
    }
    const scored = entries
      .filter((e) => e.score != null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    setTop(scored);

    const unique = new Map();
    entries.forEach((e) => {
      const label = String(e.name || "").trim();
      if (label) unique.set(label.toLowerCase(), label);
    });
    setNames([...unique.values()].sort((a, b) => a.localeCompare(b)));
  }, []);

  const sign = (e) => {
    e.preventDefault();
    const signed = name.trim();
    if (!signed) {
      setError("The dispatcher needs your name on the page.");
      return;
    }
    setBusy(true);
    setError("");
    const entries = readLogbook();
    const myPlays = entries.filter((item) => item.name?.toLowerCase() === signed.toLowerCase()).length;
    const rank = rankForPlays(myPlays);
    entries.push({
      name: signed,
      played_at: now.toISOString(),
      position: rank,
      score: null
    });
    writeLogbook(entries);
    onSigned();
  };

  const pick = (label) => {
    setName(label);
    const entries = readLogbook();
    const myPlays = entries.filter((item) => item.name?.toLowerCase() === label.toLowerCase()).length;
    setPosition(rankForPlays(myPlays));
    setCursor(names.indexOf(label));
    setStep("login");
    setListOpen(false);
    setError("");
  };

  const padConnected = useGamepadNav({
    active: !busy,
    onMove: (dir) => {
      if (!names.length) return;
      const next =
        cursor < 0
          ? dir > 0
            ? 0
            : names.length - 1
          : (cursor + dir + names.length) % names.length;
      setCursor(next);
      setName(names[next]);
      setStep("name");
      setListOpen(true);
      setError("");
    },
    onConfirm: () => {
      if (step === "name" && cursor >= 0 && names[cursor]) {
        pick(names[cursor]);
        return;
      }
      formRef.current?.requestSubmit();
    }
  });

  return (
    <div className="opening-fade h-full w-full overflow-y-auto bg-[#0f110e] p-2 sm:p-4 lg:p-6">
      <form
        ref={formRef}
        onSubmit={sign}
        className="mx-auto w-full max-w-6xl rounded-sm bg-[#eee4cd] px-5 py-5 text-[#2e251e] shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:px-10 sm:py-7 lg:px-12"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(160,124,74,0.16), transparent 42%), radial-gradient(circle at 82% 88%, rgba(120,92,54,0.18), transparent 46%)"
        }}
      >
        <Image src={OPENING_MEDIA.banner} alt="The Addison Branch" className="mx-auto w-full max-w-lg" />

        <div className="mt-5 text-center">
          <h2 className="font-serif text-sm font-bold uppercase tracking-[0.18em] sm:text-base">Rutland Railroad Company</h2>
          <h3 className="mt-1 font-serif text-xs font-bold uppercase tracking-[0.14em] sm:text-sm">
            Leicester Junction Dispatch Station
          </h3>
          <p className="mx-auto mt-4 max-w-lg font-serif text-[13px] leading-relaxed sm:text-sm">
            Engineers must sign in with the dispatcher at Leicester Junction before handling trains on the Addison
            Branch. If you are a new crew member, you&apos;ll need to enter your name on a new page in the station logbook.
          </p>
          <p className="mx-auto mt-2 max-w-lg font-serif text-[12px] leading-relaxed italic sm:text-[13px]">
            You&apos;re automatically a section hand the first time you play. Play often and you can be promoted to
            Brakeman, Fireman, Engineer and Conductor!
          </p>
        </div>

        <div className="relative mt-6 font-serif">
          <div className="flex items-baseline gap-2">
            <label htmlFor="logbook-name" className="text-xs font-bold uppercase tracking-[0.14em]">
              Name:
            </label>
            <input
              id="logbook-name"
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                const entries = readLogbook();
                const myPlays = entries.filter((item) => item.name?.toLowerCase() === val.trim().toLowerCase()).length;
                setPosition(rankForPlays(myPlays));
                setCursor(-1);
                setStep("name");
              }}
              autoComplete="off"
              autoFocus
              placeholder="your name"
              aria-expanded={listOpen}
              aria-controls="logbook-crew-list"
              className="min-w-0 flex-1 border-0 border-b border-[#3a2f24] bg-transparent px-1 pb-1 font-serif text-base text-[#1f1a15] outline-none placeholder:text-[#8c7c63] focus:border-[#1a3d5c]"
            />
            <button
              type="button"
              aria-label="Crew who have signed before"
              onClick={() => setListOpen((o) => !o)}
              className="rounded-sm border border-[#3a2f24]/40 p-1 text-[#3a2f24] transition-colors hover:bg-[#e3d7bb]"
            >
              <ChevronDown className={`h-4 w-4 transition-transform ${listOpen ? "rotate-180" : ""}`} />
            </button>
          </div>

          {listOpen && names.length > 0 && (
            <ul
              id="logbook-crew-list"
              role="listbox"
              className="absolute left-0 right-0 z-20 mt-1 max-h-52 overflow-y-auto border border-[#3a2f24] bg-[#f4ecd8] shadow-[0_14px_30px_rgba(0,0,0,0.28)] sm:left-14 sm:right-auto sm:min-w-[15rem]"
            >
              {names.map((label, i) => (
                <li key={label}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === cursor}
                    onClick={() => pick(label)}
                    className={`block w-full px-3 py-1.5 text-left font-serif text-[13px] transition-colors ${
                      i === cursor ? "bg-[#1a3d5c] text-[#f0e6cc]" : "hover:bg-[#e3d7bb]"
                    }`}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:gap-10">
          <div className="self-start border-y border-[#4a4a4a]">
            <div className="grid grid-cols-[1.4fr_1fr_1.2fr_0.7fr] font-serif text-[11px] font-bold uppercase tracking-wide text-[#1a3d5c]">
              <span className="py-2 pl-2">Date</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Time</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Position</span>
              <span className="border-l border-[#b22222] py-2 pl-2">Score</span>
            </div>
            <div className="grid grid-cols-[1.4fr_1fr_1.2fr_0.7fr] border-t border-[#4a4a4a] font-serif text-[13px]">
              <span className="py-2 pl-2">{dateOf(now)}</span>
              <span className="border-l border-[#b22222] py-2 pl-2">{timeOf(now)}</span>
              <span className="border-l border-[#b22222] py-2 pl-2">{position}</span>
              <span className="border-l border-[#b22222] py-2 pl-2 text-[#8c7c63]"></span>
            </div>
          </div>

          <div className="self-start">
            <div className="mx-auto mb-3 flex w-32 items-center justify-center">
              <span className="h-px flex-1 bg-[#a99876]" />
              <span className="px-2 text-[10px] text-[#a99876]"></span>
              <span className="h-px flex-1 bg-[#a99876]" />
            </div>
            <h4 className="text-center font-serif text-sm font-bold uppercase tracking-[0.18em]">Top Scorers</h4>
            <ul className="mx-auto mt-3 font-serif text-[13px]">
              {["1st.", "2nd.", "3rd."].map((place, i) => {
                const entry = top[i];
                return (
                  <li key={place} className="flex items-baseline gap-2 py-1">

                  <span className="w-8 font-bold">{place}</span>
                  <span className="min-w-0 flex-1 truncate border-b border-dotted border-[#8c7c63]">
                    {entry ? entry.name : "\u00A0"}
                  </span>
                  <span className="tabular-nums">{entry?.score != null ? `${entry.score}` : ""} PT</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {error && <p className="mt-4 text-center font-serif text-xs font-bold text-[#8a1c1c]">{error}</p>}

      <div className="mt-6 flex justify-center">
        <button
          type="submit"
          disabled={busy}
          className={`rounded-sm border border-[#1e4d2b] bg-[#1e4d2b] px-5 py-2 font-serif text-xs font-bold uppercase tracking-[0.16em] text-[#f0e6cc] shadow transition-colors hover:bg-[#24603a] disabled:opacity-60 ${
            padConnected && step === "login" ? "ring-2 ring-[#a99876] ring-offset-2 ring-offset-[#eee4cd]" : ""
          }`}
        >
          {busy ? "Signing in..." : "Sign the logbook"}
        </button>
      </div>

      {padConnected && (
        <p className="mt-3 text-center font-serif text-[11px] italic text-[#6d5c45]">
          Gamepad: left stick picks a name - A signs the logbook
        </p>
      )}
    </form>
  </div>
);
}