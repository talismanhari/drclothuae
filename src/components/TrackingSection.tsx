import { useEffect, useMemo, useState } from "react";
import {
  getOrder,
  getOrderStatus,
  getLastOrderId,
  getRecentOrders,
  resolveOrder,
  ORDER_CREATED_EVENT,
  STAGES,
  type Order,
} from "@/lib/orders";
import OrderTimeline from "@/components/OrderTimeline";

export default function TrackingSection() {
  const [inputId, setInputId] = useState("");
  const [order, setOrder] = useState<Order | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());
  const [simulatedStage, setSimulatedStage] = useState<number | undefined>(undefined);
  const [showHistory, setShowHistory] = useState(false);
  const recent = useMemo(() => getRecentOrders(10), [order]);

  useEffect(() => {
    const lastId = getLastOrderId();
    if (lastId) {
      const found = getOrder(lastId);
      if (found) {
        setOrder(found);
        setInputId(found.id);
      }
    }

    const onOrderCreated = (e: Event) => {
      const created = (e as CustomEvent<Order>).detail;
      setOrder(created);
      setInputId(created.id);
      setSimulatedStage(undefined);
    };
    window.addEventListener(ORDER_CREATED_EVENT, onOrderCreated);
    return () => window.removeEventListener(ORDER_CREATED_EVENT, onOrderCreated);
  }, []);

  useEffect(() => {
    if (!order) return;
    const interval = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, [order]);

  function handleTrack(id: string) {
    const trimmed = id.trim();
    if (!trimmed) return;
    const resolved = resolveOrder(trimmed);
    setOrder(resolved);
    setInputId(resolved.id);
    setSimulatedStage(undefined);
  }

  const status = order ? getOrderStatus(order.createdAt, now, simulatedStage) : undefined;
  const activeOrders = recent.filter((o) => getOrderStatus(o.createdAt).stageIndex < STAGES.length - 1);
  const pastOrders = recent.filter((o) => getOrderStatus(o.createdAt).stageIndex === STAGES.length - 1);

  return (
    <section
      id="track"
      style={{ overflowAnchor: "none" }}
      className="relative py-14 sm:py-20 bg-[#F8F7F2] overflow-hidden"
    >
      <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
      <div className="max-w-3xl mx-auto px-6 lg:px-10 relative z-10">
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="w-10 h-px bg-[#1B66D1]" />
          <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#0F172A]/45">
            Order Tracking
          </span>
          <div className="w-10 h-px bg-[#1B66D1]" />
        </div>
        <h2 className="font-jakarta font-bold text-[#0F172A] font-bold leading-tight mb-4 text-center" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
          Track Your Laundry
        </h2>
        <p className="font-jakarta text-[#0F172A]/50 text-[0.93rem] leading-[1.75] max-w-md mx-auto text-center mb-10">
          Enter your order code to see exactly where your garments are, from pickup to doorstep return.
        </p>

        <form
          className="flex flex-col sm:flex-row gap-3 mb-10"
          onSubmit={(e) => {
            e.preventDefault();
            handleTrack(inputId);
          }}
        >
          <div className="flex-1">
            <label htmlFor="track-id" className="sr-only">
              Order code
            </label>
            <input
              id="track-id"
              type="text"
              value={inputId}
              onChange={(e) => setInputId(e.target.value)}
              placeholder="e.g. DC-4821"
              className="w-full font-jakarta text-base px-5 py-3.5 rounded-2xl border border-[#0F172A]/15 bg-[#F8F7F2] text-[#0F172A] placeholder:text-[#0F172A]/35 focus:outline-none focus:border-[#0F172A]/40 transition-colors"
            />
          </div>
          <button
            type="submit"
            className="btn-brand px-7 py-3.5 rounded-2xl font-jakarta text-[13px] font-semibold tracking-wide"
          >
            Track Order
          </button>
        </form>

        {order && status && (
          <div className="pop-in border border-[#0F172A]/08 rounded-3xl p-5 sm:p-8 mb-10">
            <div className="flex items-center justify-between gap-3 mb-8">
              <div>
                <div className="font-jakarta text-[10px] tracking-[0.25em] uppercase text-[#0F172A]/40 mb-1">Order</div>
                <div className="font-jakarta font-bold font-bold text-[#0F172A] text-lg">{order.id}</div>
              </div>
              <div className="text-right min-w-0">
                <div className="font-jakarta text-[10px] tracking-[0.25em] uppercase text-[#0F172A]/40 mb-1">Service</div>
                <div className="font-jakarta font-semibold text-[#0F172A] text-[0.8rem] sm:text-[0.9rem] break-words">{order.service}</div>
              </div>
            </div>
            <OrderTimeline status={status} />

            {status.stageIndex < STAGES.length - 1 && (
              <div className="text-center mt-5">
                <button
                  type="button"
                  onClick={() => setSimulatedStage((s) => Math.min((s ?? status.stageIndex) + 1, STAGES.length - 1))}
                  className="font-jakarta text-[11px] text-[#0F172A]/30 hover:text-[#0F172A]/60 underline underline-offset-2 transition-colors"
                >
                  Simulate next stage →
                </button>
              </div>
            )}
          </div>
        )}

        {recent.length > 0 && (
          <div className="pop-in">
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className="font-jakarta text-[10px] tracking-[0.25em] uppercase text-[#0F172A]/40 hover:text-[#0F172A]/70 transition-colors mb-4 block mx-auto"
            >
              {showHistory ? "Hide" : "View"} order history on this device ({recent.length})
            </button>

            {!showHistory && (
              <div className="flex flex-wrap gap-2 justify-center">
                {recent.slice(0, 5).map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleTrack(o.id)}
                    className="font-jakarta text-[12px] font-semibold px-4 py-2 rounded-full border border-[#0F172A]/12 text-[#0F172A]/70 hover:border-[#0F172A]/35 hover:text-[#0F172A] transition-colors"
                  >
                    {o.id}
                  </button>
                ))}
              </div>
            )}

            {showHistory && (
              <div className="grid sm:grid-cols-2 gap-4">
                {activeOrders.length > 0 && (
                  <div className="sm:col-span-2">
                    <div className="font-jakarta text-[10px] tracking-[0.2em] uppercase text-[#0F172A]/40 mb-2">Active Orders</div>
                    <div className="flex flex-col gap-2">
                      {activeOrders.map((o) => {
                        const s = getOrderStatus(o.createdAt);
                        return (
                          <button
                            key={o.id}
                            onClick={() => handleTrack(o.id)}
                            className="w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl border border-[#0F172A]/10 hover:border-[#0F172A]/30 transition-colors text-left"
                          >
                            <div>
                              <div className="font-jakarta font-bold font-bold text-[#0F172A] text-[0.85rem]">{o.id}</div>
                              <div className="font-jakarta text-[12px] text-[#0F172A]/50">
                                {o.service} · {new Date(o.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-jakarta text-[12px] font-semibold text-[#1B66D1]">{s.stageLabel}</div>
                              <div className="font-jakarta text-[12px] text-[#0F172A]/60">{o.price > 0 ? `AED ${o.price}` : "Quote at pickup"}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {pastOrders.length > 0 && (
                  <div className="sm:col-span-2">
                    <div className="font-jakarta text-[10px] tracking-[0.2em] uppercase text-[#0F172A]/40 mb-2">Past Orders</div>
                    <div className="flex flex-col gap-2">
                      {pastOrders.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => handleTrack(o.id)}
                          className="w-full flex items-center justify-between gap-3 px-5 py-3.5 rounded-2xl border border-[#0F172A]/08 hover:border-[#0F172A]/25 transition-colors text-left"
                        >
                          <div>
                            <div className="font-jakarta font-bold font-bold text-[#0F172A] text-[0.85rem]">{o.id}</div>
                            <div className="font-jakarta text-[12px] text-[#0F172A]/50">
                              {o.service} · {new Date(o.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="font-jakarta text-[12px] font-semibold text-[#0F172A]/60">Done</div>
                            <div className="font-jakarta text-[12px] text-[#0F172A]/60">{o.price > 0 ? `AED ${o.price}` : "Quote at pickup"}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
