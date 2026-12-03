import React from "react";

// The order book for the run: every order the dispatcher has handed up, kept on
// the same aged paper as the sheets themselves. The crew reads them and works
// the branch to them by hand; nothing here moves the train.
export default function OrderBook({ orders, onBack }) {
  const listed = [...orders].reverse();

  return (
    <div
      className="rounded-sm px-4 pb-4 pt-4 text-[#1a1a1a] shadow-[0_18px_50px_rgba(0,0,0,0.55)] sm:px-6"
      style={{
        backgroundColor: "#eee4cd",
        backgroundImage:
          "radial-gradient(circle at 18% 10%, rgba(160,124,74,0.18), transparent 42%), radial-gradient(circle at 85% 90%, rgba(120,92,54,0.2), transparent 46%)"
      }}
    >
      <div className="text-center">
        <p className="font-serif text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#6b5b45]">
          Rutland Railway Corporation
        </p>
        <h2 className="mt-1 font-serif text-[16px] font-bold uppercase leading-none tracking-[0.14em]">
          Train Order Book
        </h2>
        <div className="mx-auto mt-2 flex w-36 items-center justify-center">
          <span className="h-px flex-1 bg-[#a99876]" />
          <span className="px-2 text-[9px] text-[#a99876]">✦</span>
          <span className="h-px flex-1 bg-[#a99876]" />
        </div>
        <p className="mt-1.5 font-serif text-[10px] italic text-[#4b3f2f]">
          Addison Sub-Division · orders issued on this run
        </p>
      </div>

      {listed.length === 0 ? (
        <p className="mt-5 border-y border-[#4a4a4a] py-4 text-center font-serif text-[12px] italic text-[#4b3f2f]">
          No orders have been handed up on this run.
        </p>
      ) : (
        <ol className="mt-3 divide-y divide-[#b9a884] border-y border-[#4a4a4a]">
          {listed.map((order) => (
            <li key={order.id} className="py-2">
              <div className="flex items-baseline justify-between gap-2 font-serif text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#1a3d5c]">
                <span>Order No. {order.no}</span>
                <span className="tabular-nums">{order.madeAt}</span>
              </div>
              <p className="mt-1 font-serif text-[13px] italic leading-snug">{order.lines.join(" ")}</p>
              <p className="mt-0.5 font-serif text-[8.5px] uppercase tracking-[0.1em] text-[#4b3f2f]">
                Effective {order.effective}
                {order.checkedAt ? ` · Checked ${order.checkedAt}` : " · Not checked"}
              </p>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={onBack}
          className="rounded-sm border border-[#1e4d2b] bg-[#1e4d2b] px-4 py-1.5 font-serif text-[10px] font-bold uppercase tracking-[0.14em] text-[#f0e6cc] transition-colors hover:bg-[#24603a]"
        >
          New order
        </button>
      </div>
    </div>
  );
}