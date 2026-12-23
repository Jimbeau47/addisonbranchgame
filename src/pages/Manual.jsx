import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Loader2 } from "lucide-react";
import ManualToc from "@/components/manual/ManualToc";
import ManualSection from "@/components/manual/ManualSection";
import downloadManualPdf from "@/lib/manualPdf";
import { CONTROLLER_LAYOUT_URL } from "@/data/controllerLayout";
import {
  MANUAL_TITLE,
  MANUAL_SUBTITLE,
  MANUAL_RAILROAD,
  MANUAL_RELEASE,
  MANUAL_REVISED,
  MANUAL_PREFACE,
  MANUAL_PARTS
} from "@/data/manual";

export default function Manual() {
  const [preparing, setPreparing] = useState(false);

  // The PDF is drawn in the browser from the same content this page prints, so
  // the download always carries the release shown at the top of the sheet.
  // The pad's layout sheet is read into the document as well, so the printed
  // manual carries the plate its caption refers to. If the picture cannot be
  // read, the manual still sets and prints the caption in its place.
  const download = async () => {
    setPreparing(true);
    const images = {};
    try {
      const res = await fetch(CONTROLLER_LAYOUT_URL);
      const blob = await res.blob();
      images[CONTROLLER_LAYOUT_URL] = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      // Printed without the plate.
    }
    try {
      downloadManualPdf(images);
    } finally {
      setPreparing(false);
    }
  };

  let sectionNo = 0;

  return (
    <div className="dark min-h-[100dvh] bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-neutral-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-3 py-2.5 sm:px-6">
          <Link
            to="/game"
            className="flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1.5 text-small font-semibold uppercase tracking-widest text-neutral-300 transition-colors hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Cab
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-small uppercase tracking-[0.18em] text-neutral-300">Rutland Railroad Company</p>
            <h1 className="truncate font-serif text-read font-semibold">Operating Manual</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-sm border border-[#a99876]/60 px-2 py-1 text-small font-bold uppercase tracking-[0.14em] text-[#a99876]">
              Release {MANUAL_RELEASE}
            </span>
            <button
              type="button"
              onClick={download}
              disabled={preparing}
              className="flex items-center gap-1.5 rounded-sm bg-[#a99876] px-3 py-1.5 text-small font-bold uppercase tracking-[0.12em] text-[#1c1917] transition-colors hover:bg-[#b9a884] disabled:opacity-60"
            >
              {preparing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              {preparing ? "Setting type…" : "Download PDF"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-3 py-5 sm:px-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:py-8">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-sm bg-[#eee4cd] p-4 text-[#2e251e]">
            <ManualToc />
            <div className="mt-4 border-t border-[#a99876] pt-3">
              <p className="text-small uppercase tracking-[0.16em] text-[#6d5c45]">Release</p>
              <p className="mt-1 font-serif text-head font-bold text-[#2e251e]">{MANUAL_RELEASE}</p>
              <p className="text-small text-[#6d5c45]">Revised {MANUAL_REVISED}</p>
            </div>
          </div>
        </aside>

        <main
          className="rounded-sm bg-[#eee4cd] px-5 py-6 text-[#2e251e] shadow-[0_24px_70px_rgba(0,0,0,0.55)] sm:px-10 sm:py-9 lg:px-12"
          style={{
            backgroundImage:
              "radial-gradient(circle at 14% 6%, rgba(160,124,74,0.14), transparent 40%), radial-gradient(circle at 88% 94%, rgba(120,92,54,0.16), transparent 44%)"
          }}
        >
          <div className="border-b border-[#a99876] pb-6">
            <p className="text-small font-bold uppercase tracking-[0.2em] text-[#1a3d5c]">{MANUAL_RAILROAD}</p>
            <h2 className="mt-3 font-serif text-banner font-bold leading-none tracking-tight">{MANUAL_TITLE}</h2>
            <p className="mt-2 font-serif text-head italic text-[#1a3d5c]">{MANUAL_SUBTITLE}</p>
            <div className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <p className="text-fine font-bold uppercase tracking-[0.18em] text-[#6d5c45]">Manual release</p>
                <p className="font-serif text-banner font-bold leading-none text-[#2e251e]">{MANUAL_RELEASE}</p>
              </div>
              <p className="font-serif text-read text-[#6d5c45]">Revised {MANUAL_REVISED}</p>
            </div>
          </div>

          <p className="mt-5 font-serif text-large leading-relaxed text-[#4a3f33]">{MANUAL_PREFACE}</p>

          <div className="mt-6 border-y border-[#cbbfa4] py-4 lg:hidden">
            <ManualToc />
          </div>

          {MANUAL_PARTS.map((part) => (
            <div key={part.id} className="mt-9 first-of-type:mt-8">
              <div className="mb-5 flex items-baseline gap-3 border-b border-[#a99876] pb-2">
                <span className="font-serif text-small font-bold uppercase tracking-[0.2em] text-[#75623d]">
                  Part {part.numeral}
                </span>
                <h2 className="font-serif text-head font-bold uppercase tracking-[0.08em] text-[#1a3d5c]">
                  {part.title}
                </h2>
              </div>
              <div className="space-y-8">
                {part.sections.map((section) => {
                  sectionNo += 1;
                  return <ManualSection key={section.id} section={section} index={sectionNo} />;
                })}
              </div>
            </div>
          ))}

          <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#a99876] pt-3 font-serif text-small text-[#6d5c45]">
            <span>
              The Addison Branch Operating Manual · Release {MANUAL_RELEASE}
            </span>
            <span>Revised {MANUAL_REVISED}</span>
          </div>
        </main>
      </div>
    </div>
  );
}