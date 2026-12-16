import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import TrainOrderSheet from "@/components/orders/TrainOrderSheet";
import OrderBook from "@/components/orders/OrderBook";
import { STATIONS } from "@/data/branch";

// The crew's train orders: the latest one picked up off a hook, as the sheet
// reads, and the order book with every order delivered on this run. Orders are
// only ever put out to protect the work extra, and they are picked up on the
// fly as the train goes by a station that holds one; nothing is filed here.
export default function TrainOrdersPanel({ open, onClose, orders, crewName = "", fullScreen = false }) {
  const [view, setView] = useState("sheet");
  const order = orders[orders.length - 1] || null;

  useEffect(() => {
    if (open) setView(order ? "sheet" : "book");
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      data-pad-paper
      className={
        fullScreen
          ? "fixed inset-x-0 bottom-14 top-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0f110e]/95 p-3 sm:p-6"
          : "fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center"
      }
    >
      <div className={fullScreen ? "w-full max-w-2xl" : "w-full max-w-md"}>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            data-pad-close
            aria-label="Close train orders"
            className="rounded-full border border-white/25 p-1.5 text-white/70 transition-colors hover:border-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {view === "sheet" && order ? (
          <>
            <TrainOrderSheet
              order={order}
              addressAt={order.deliveredAt || (STATIONS[order.stationKey] || {}).name}
              trainLabel={`No. ${order.regular}`}
              direction={order.direction}
              crewName={order.crew || crewName}
              checkedAt={order.checkedAt}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setView("book")}
                className="rounded-sm border border-[#e6ddb5]/40 px-4 py-2 font-serif text-[10px] font-bold uppercase tracking-[0.14em] text-[#e6ddb5]/80 transition-colors hover:border-[#e6ddb5] hover:text-[#e6ddb5]"
              >
                Order book ({orders.length})
              </button>
            </div>
          </>
        ) : (
          <OrderBook orders={orders} onBack={order ? () => setView("sheet") : null} />
        )}
      </div>
    </div>
  );
}