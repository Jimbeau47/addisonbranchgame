import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import TrainOrderSheet from "@/components/orders/TrainOrderSheet";
import OrderBook from "@/components/orders/OrderBook";
import { drawOrder } from "@/data/trainOrders";
import { formatClock } from "@/data/timetable";
import { STATIONS } from "@/data/branch";

// The dispatcher's window: each time it is opened it draws a new Form 19, and
// the crew either files it in the order book or closes the window. The sheet is
// only paper — the orders are worked by hand from the order book.
export default function TrainOrdersPanel({ open, onClose, minutes, orders, onIssue, atStation, mp, facing = 1, crewName = "", fullScreen = false }) {
  const [view, setView] = useState("sheet");
  const [order, setOrder] = useState(null);
  const [checkedAt, setCheckedAt] = useState(null);

  useEffect(() => {
    if (!open) return;
    setView("sheet");
    setCheckedAt(null);
    setOrder(drawOrder({ minutes, orderNo: orders.length + 1, atStationKey: atStation, mp, facing }));
    // A fresh order is drawn each time the window opens, against the clock then showing.
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !order) return null;

  const issue = () => {
    onIssue({ ...order, crew: crewName, checkedAt });
    setCheckedAt(null);
    setOrder(drawOrder({ minutes, orderNo: order.no + 1, atStationKey: atStation, mp, facing }));
  };

  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#0f110e]/95 p-3 sm:p-6"
          : "fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:items-center"
      }
    >
      <div className={fullScreen ? "w-full max-w-2xl" : "w-full max-w-md"}>
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close train orders"
            className="rounded-full border border-white/25 p-1.5 text-white/70 transition-colors hover:border-white/60 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {view === "sheet" ? (
          <>
            <TrainOrderSheet
              order={order}
              addressAt={atStation ? STATIONS[atStation].name : "Leicester Junction"}
              direction={facing >= 0 ? "North" : "South"}
              crewName={crewName}
              checkedAt={checkedAt}
              onCheck={() => setCheckedAt(formatClock(minutes))}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={issue}
                className="rounded-sm border border-[#1e4d2b] bg-[#1e4d2b] px-4 py-2 font-serif text-[10px] font-bold uppercase tracking-[0.14em] text-[#f0e6cc] transition-colors hover:bg-[#24603a]"
              >
                Add to order book
              </button>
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
          <OrderBook orders={orders} onBack={() => setView("sheet")} />
        )}
      </div>
    </div>
  );
}