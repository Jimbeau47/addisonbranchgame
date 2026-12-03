import React from "react";

// Form 19, the train order sheet, set as the dispatcher's carbon reads: the
// corporation line, the order number and date, the address to the crew, ten
// ruled lines for the body, and the foot where the crew member checks the time
// the order takes effect and signs their name against "Our.".
export default function TrainOrderSheet({
  order,
  addressAt = "Leicester Junction",
  extraNo = "457",
  direction = "North",
  crewName = "",
  checkedAt = null,
  onCheck
}) {
  const bodyLines = Array.from({ length: 10 }, (_, i) => order.lines[i] || "");
  const signed = crewName || "";

  return (
    <div
      className="relative rounded-sm px-4 pb-3 pt-4 text-[#1a1a1a] shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:px-6"
      style={{
        backgroundColor: "#e6ddb5",
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(120,96,52,0.10) 0px, rgba(120,96,52,0.10) 1px, transparent 1px, transparent 46px), radial-gradient(circle at 12% 16%, rgba(150,116,58,0.30), transparent 40%), radial-gradient(circle at 88% 78%, rgba(120,92,44,0.28), transparent 44%)"
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="border border-[#1a1a1a]/70 px-1.5 py-0.5 text-center font-serif text-[7.5px] uppercase leading-tight">
          <span className="block">D.N. 10</span>
          <span className="block font-bold">Form 19</span>
        </div>
        <h2 className="flex-1 self-center text-center font-serif text-[10.5px] font-bold uppercase leading-tight tracking-[0.1em] sm:text-[12.5px]">
          Rutland Railway Corporation
        </h2>
        <div className="border border-[#1a1a1a]/70 px-1.5 py-0.5 text-center font-serif text-[7.5px] uppercase leading-tight">
          <span className="block font-bold">Form 19</span>
        </div>
      </div>

      <p className="mt-1 text-center font-serif text-[7.5px] uppercase leading-tight tracking-[0.14em] text-[#1a1a1a]/75">
        Addison Sub-Division · east end Leicester Jct. · west end Larrabees Point
      </p>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 font-serif text-[11.5px]">
        <p>
          Train Order No.{" "}
          <span className="inline-block min-w-[2.5rem] border-b border-[#1a1a1a] px-2 pb-0.5 text-center text-[13px] font-semibold">
            {order.no}
          </span>
        </p>
        <p>
          Date{" "}
          <span className="inline-block border-b border-[#1a1a1a] px-2 pb-0.5 text-[12px]">{order.date}</span>
        </p>
      </div>

      <p className="mt-2 font-serif text-[11px] leading-relaxed">
        To{" "}
        <span className="border-b border-[#1a1a1a] px-1 font-serif text-[13px] italic">{signed || "—"}</span> Extra{" "}
        <span className="border-b border-[#1a1a1a] px-1">{extraNo}</span> {direction} at{" "}
        <span className="border-b border-[#1a1a1a] px-1">{addressAt}</span>
      </p>

      <div className="mt-2 flex items-center justify-between border-y border-[#1a1a1a] py-0.5 font-serif text-[8px] uppercase tracking-[0.14em]">
        <span>X</span>
        <span>Opr.:</span>
        <span>M</span>
      </div>

      <div>
        {bodyLines.map((line, i) => (
          <div key={i} className="flex h-[21px] items-end border-b border-[#1a1a1a]/35">
            <span className="truncate px-1 pb-0.5 font-serif text-[13px] italic leading-none">{line}</span>
          </div>
        ))}
      </div>

      <p className="mt-2 text-center font-serif text-[7.5px] font-bold uppercase leading-tight tracking-[0.06em]">
        Conductor and engineman must each have a copy of this order
      </p>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-x-4 gap-y-1.5 border-t border-[#1a1a1a] pt-1.5 font-serif text-[9px] uppercase tracking-[0.08em]">
        <span className="flex items-center gap-1.5">
          Status:
          <button
            type="button"
            onClick={onCheck}
            aria-label="Check this order"
            className="flex h-4 w-4 items-center justify-center border border-[#1a1a1a] transition-colors hover:bg-[#1a1a1a]/10"
          >
            {checkedAt && <span className="font-serif text-[12px] leading-none">✓</span>}
          </button>
        </span>
        <span className="flex items-baseline gap-1.5">
          Time:
          <span className="min-w-[3.75rem] border-b border-[#1a1a1a] pb-0.5 text-center font-serif text-[11px] normal-case italic">
            {checkedAt || "\u00A0"}
          </span>
        </span>
        <span className="flex flex-1 items-baseline gap-1.5">
          By:
          <span className="min-w-[6.5rem] flex-1 border-b border-[#1a1a1a] pb-0.5 font-serif text-[12px] normal-case italic">
            {checkedAt ? signed : "\u00A0"}
          </span>
        </span>
      </div>
    </div>
  );
}