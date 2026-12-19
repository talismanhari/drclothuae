import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ESTIMATED_PRICE_DISCLAIMER,
  GARMENT_RATES,
  SERVICES,
  type GarmentRate,
} from "@/lib/services";
import { createOrder } from "@/lib/orders";
import { buildWhatsAppUrl } from "@/lib/contact";
import DatePicker from "@/components/DatePicker";

type FinishOption = "Folded" | "On Hangers";
type RateMode = "steamPress" | "washPress" | "dryClean";

type FormState = {
  name: string;
  phone: string;
  flatVilla: string;
  buildingName: string;
  street: string;
  area: string;
  landmark: string;
  services: string[];
  finish: FinishOption;
};

type FormErrors = Partial<Record<keyof FormState, string>> & { slot?: string };

const INITIAL: FormState = {
  name: "",
  phone: "",
  flatVilla: "",
  buildingName: "",
  street: "",
  area: "",
  landmark: "",
  services: [],
  finish: "Folded",
};

const FINISH_OPTIONS: { value: FinishOption; label: string; desc: string }[] = [
  { value: "Folded", label: "Neatly Folded", desc: "Stacked & packed for easy storage" },
  { value: "On Hangers", label: "Set on Hangers", desc: "Ready to hang straight in your wardrobe" },
];

const RATE_MODES: { key: RateMode; label: string }[] = [
  { key: "steamPress", label: "Steam Press" },
  { key: "washPress", label: "Wash + Press" },
  { key: "dryClean", label: "Dry Cleaning" },
];

const PRICED_GARMENTS = GARMENT_RATES.filter(
  (g) => g.steamPress !== null || g.washPress !== null || g.dryClean !== null
);

function getUnitRate(g: GarmentRate, mode: RateMode): number | null {
  return g[mode] ?? g.washPress ?? g.dryClean ?? g.steamPress;
}

const PHONE_PATTERN = /^\+?[\d\s()-]{7,}$/;
const STEPS = ["Service", "Items & Finish", "Schedule", "Confirm"];

export default function BookingSection() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [rateMode, setRateMode] = useState<RateMode>("washPress");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [garmentQuery, setGarmentQuery] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  const [showConfirmRates, setShowConfirmRates] = useState(true);
  const [pickupDate, setPickupDate] = useState<Date | null>(null);
  const [pickupWindow, setPickupWindow] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    waUrl: string;
    name: string;
    phone: string;
    slot: string;
    service: string;
    finish: FinishOption;
    address: string;
    totalPieces: number;
    estimatedTotal: number;
  } | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const wizardTopRef = useRef<HTMLDivElement>(null);
  const hasInteractedRef = useRef(false);
  const lastStepChangeRef = useRef(0);

  useEffect(() => {
    if (!hasInteractedRef.current || !wizardTopRef.current) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const el = wizardTopRef.current;
        if (!el) return;
        const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 92);
        window.scrollTo({ top: targetY, behavior: "auto" });
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [step, confirmedOrder]);

  const selectedServices = SERVICES.filter((s) => form.services.includes(s.title));

  const itemizedEstimate = useMemo(() => {
    return PRICED_GARMENTS.filter((g) => (quantities[g.item] ?? 0) > 0).map((g) => {
      const qty = quantities[g.item] ?? 0;
      const unitRate = getUnitRate(g, rateMode) ?? 0;
      return {
        item: g.item,
        detailed: Boolean(g.detailed),
        qty,
        unitRate,
        subtotal: qty * unitRate,
      };
    });
  }, [quantities, rateMode]);

  const filteredGarments = useMemo(() => {
    const q = garmentQuery.trim().toLowerCase();
    return PRICED_GARMENTS.filter((g) => {
      if (onlySelected && (quantities[g.item] ?? 0) === 0) return false;
      if (q && !g.item.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [garmentQuery, onlySelected, quantities]);

  const totalPieces = itemizedEstimate.reduce((sum, x) => sum + x.qty, 0);
  const estimatedTotal = itemizedEstimate.reduce((sum, x) => sum + x.subtotal, 0);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function toggleService(title: string) {
    setForm((f) => {
      const nextServices = f.services.includes(title)
        ? f.services.filter((t) => t !== title)
        : [...f.services, title];
      if (nextServices.length === 1) {
        if (nextServices[0] === "Dry Cleaning") setRateMode("dryClean");
        else if (nextServices[0] === "Steam Pressing") setRateMode("steamPress");
        else setRateMode("washPress");
      }
      return { ...f, services: nextServices };
    });
    setErrors((e) => ({ ...e, services: undefined }));
  }

  function adjustQty(item: string, delta: number) {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[item] ?? 0) + delta);
      return { ...prev, [item]: next };
    });
    setErrors((e) => ({ ...e, services: undefined }));
  }

  function validateStep(index: number): FormErrors {
    const next: FormErrors = {};
    if (index === 0) {
      if (form.services.length === 0) {
        next.services = "Pick at least one service to continue.";
      }
    }
    if (index === 2) {
      if (!form.name.trim()) next.name = "Please enter your name.";
      if (!PHONE_PATTERN.test(form.phone.trim())) next.phone = "Enter a valid phone number.";
      if (!form.flatVilla.trim()) next.flatVilla = "Enter flat or villa number.";
      if (!form.buildingName.trim()) next.buildingName = "Enter building name.";
      if (!form.street.trim()) next.street = "Enter street name or number.";
      if (!form.area.trim()) next.area = "Enter area or cluster.";
      if (!pickupDate || !pickupWindow) next.slot = "Pick a date and time window.";
    }
    return next;
  }

  function formatAddress(): string {
    const parts = [
      `Flat/Villa: ${form.flatVilla.trim()}`,
      `Building: ${form.buildingName.trim()}`,
      `Street: ${form.street.trim()}`,
      `Area: ${form.area.trim()}`,
    ];
    if (form.landmark.trim()) parts.push(`Landmark: ${form.landmark.trim()}`);
    return parts.join(", ");
  }

  function blurActive() {
    (document.activeElement as HTMLElement | null)?.blur?.();
  }

  function canAdvance(): boolean {
    const now = Date.now();
    if (now - lastStepChangeRef.current < 260) return false;
    lastStepChangeRef.current = now;
    return true;
  }

  function goNext() {
    if (!canAdvance()) return;
    blurActive();
    const validationErrors = validateStep(step);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    hasInteractedRef.current = true;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    if (!canAdvance()) return;
    blurActive();
    hasInteractedRef.current = true;
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleStepClick(target: number) {
    if (confirmedOrder || !canAdvance()) return;
    blurActive();
    if (target <= step) {
      hasInteractedRef.current = true;
      setStep(target);
      return;
    }
    // Validate intermediate steps when jumping forward
    for (let i = step; i < target; i += 1) {
      const validationErrors = validateStep(i);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        hasInteractedRef.current = true;
        setStep(i);
        return;
      }
    }
    hasInteractedRef.current = true;
    setStep(target);
  }

  function startNewBooking() {
    hasInteractedRef.current = true;
    setConfirmedOrder(null);
    setCopiedId(false);
    setStep(0);
    setErrors({});
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (confirmedOrder || !canAdvance()) return;
    blurActive();
    hasInteractedRef.current = true;
    const step0Errors = validateStep(0);
    if (Object.keys(step0Errors).length > 0) {
      setErrors(step0Errors);
      setStep(0);
      return;
    }
    const validationErrors = validateStep(2);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStep(2);
      return;
    }

    const slotLabel = `${pickupDate!.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · ${pickupWindow}`;
    const fullAddress = formatAddress();
    const serviceLabel =
      selectedServices.length > 0
        ? selectedServices.map((s) => s.title).join(", ")
        : RATE_MODES.find((m) => m.key === rateMode)?.label ?? "Laundry Care";

    const order = createOrder({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: fullAddress,
      service: totalPieces > 0 ? `${serviceLabel} (${totalPieces} pcs)` : serviceLabel,
      slot: slotLabel,
      price: Math.round(estimatedTotal * 100) / 100,
    });

    const itemsText =
      itemizedEstimate.length > 0
        ? `\nItems (${RATE_MODES.find((m) => m.key === rateMode)?.label}):\n` +
          itemizedEstimate
            .map((x) => `- ${x.item}${x.detailed ? "*" : ""} × ${x.qty} = AED ${x.subtotal.toFixed(2)}`)
            .join("\n") +
          `\nEstimated Amount*: AED ${estimatedTotal.toFixed(2)}`
        : "";

    const message =
      `Hello DoctorCloth Dubai, I'd like to schedule a doorstep pickup.\n\n` +
      `Order: ${order.id}\n` +
      `Name: ${order.name}\n` +
      `Phone: ${order.phone}\n` +
      `Service: ${order.service}\n` +
      `Finish: ${form.finish}\n` +
      `Pickup slot: ${order.slot}\n` +
      `Flat/Villa: ${form.flatVilla.trim()}\n` +
      `Building: ${form.buildingName.trim()}\n` +
      `Street: ${form.street.trim()}\n` +
      `Area: ${form.area.trim()}` +
      (form.landmark.trim() ? `\nLandmark: ${form.landmark.trim()}` : "") +
      itemsText;

    setConfirmedOrder({
      id: order.id,
      waUrl: buildWhatsAppUrl(message),
      name: order.name,
      phone: order.phone,
      slot: slotLabel,
      service: serviceLabel,
      finish: form.finish,
      address: fullAddress,
      totalPieces,
      estimatedTotal,
    });
    setCopiedId(false);
    setForm(INITIAL);
    setQuantities({});
    setGarmentQuery("");
    setOnlySelected(false);
    setPickupDate(null);
    setPickupWindow(null);
  }

  const inputClass =
    "w-full font-jakarta text-base px-4 py-3 min-h-[48px] rounded-xl border border-[#0F172A]/12 bg-white text-[#0F172A] placeholder:text-[#0F172A]/40 focus:outline-none focus:border-[#1B66D1] focus:ring-4 focus:ring-[#1B66D1]/10 transition-all";
  const labelClass =
    "font-jakarta text-[11px] font-bold tracking-[0.12em] uppercase text-[#0F172A]/65 mb-1.5 block";

  const activeVisualStep = confirmedOrder ? STEPS.length : step;

  return (
    <section
      id="book"
      style={{ overflowAnchor: "none" }}
      className="relative py-16 sm:py-24 bg-gradient-to-b from-white via-[#F4F8FE] to-white overflow-hidden"
    >
      <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
      <div className="max-w-4xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="text-center mb-2.5">
          <span className="font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase text-[#1B66D1]">
            ( BOOK A PICKUP )
          </span>
        </div>
        <h2
          className="font-jakarta font-extrabold text-[#0F172A] tracking-tight leading-tight mb-3 text-center"
          style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.75rem)" }}
        >
          Schedule Your Laundry
        </h2>
        <p className="font-jakarta text-[#0F172A]/65 text-base leading-relaxed max-w-lg mx-auto text-center mb-8">
          Pick your services, customize garment finish &amp; quantities, and lock in a doorstep pickup slot.
        </p>

        <div
          ref={wizardTopRef}
          className="scroll-mt-[92px] bg-white/95 backdrop-blur-md border border-[#0F172A]/10 rounded-3xl p-5 sm:p-9 shadow-[0_20px_60px_-15px_rgba(11,34,82,0.09)]"
        >
          {/* Reference-Matched Connected 4-Step Progress Bar */}
          {confirmedOrder && (
            <p className="font-jakarta text-sm font-medium text-[#0F172A]/65 text-center mb-6">
              Thank you. Your order has been Confirmed
            </p>
          )}

          <nav aria-label="Booking progress" className="mb-10 px-1 sm:px-6">
            <ol className="flex items-start justify-between">
              {STEPS.map((label, i) => {
                const isDone = i < activeVisualStep;
                const isCurrent = i === activeVisualStep;
                const lineDone = i < activeVisualStep;

                return (
                  <li key={label} className="relative flex-1 flex flex-col items-center">
                    {/* Connecting line to next node */}
                    {i < STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="absolute top-[15px] left-[calc(50%+16px)] right-[calc(-50%+16px)] h-[1.5px] bg-[#0F172A]/12 overflow-hidden"
                      >
                        <div
                          className={`h-full bg-[#1B66D1] transition-all duration-300 ${
                            lineDone ? "w-full" : "w-0"
                          }`}
                        />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleStepClick(i)}
                      disabled={Boolean(confirmedOrder)}
                      aria-current={isCurrent ? "step" : undefined}
                      className="group relative z-10 flex flex-col items-center focus:outline-none disabled:cursor-default"
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-jakarta text-[13px] font-bold tabular-nums transition-all duration-200 ${
                          isDone
                            ? "bg-[#1B66D1] text-white shadow-sm shadow-[#1B66D1]/30"
                            : isCurrent
                              ? "bg-[#E8F1FC] text-[#1B66D1] ring-4 ring-[#1B66D1]/15"
                              : "bg-white border border-[#0F172A]/20 text-[#0F172A]/45 group-hover:border-[#1B66D1]/50 group-hover:text-[#1B66D1]"
                        }`}
                      >
                        {isDone ? "✓" : i + 1}
                      </span>
                      <span
                        className={`mt-2.5 font-jakarta text-[11px] sm:text-[12px] tracking-tight text-center transition-colors ${
                          isDone
                            ? "font-semibold text-[#1B66D1]"
                            : isCurrent
                              ? "font-bold text-[#0F172A]"
                              : "font-medium text-[#0F172A]/45 group-hover:text-[#0F172A]/75"
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {confirmedOrder ? (
            <div className="rounded-2xl border border-[#1B66D1]/20 bg-gradient-to-br from-[#F4F8FE] via-white to-[#F4F8FE] p-6 sm:p-8 text-center min-h-[520px] flex flex-col justify-center">
              <div className="w-12 h-12 rounded-full bg-[#1B66D1] text-white flex items-center justify-center mx-auto mb-4 shadow-md shadow-[#1B66D1]/25 text-lg font-bold">
                ✓
              </div>
              <div className="font-jakarta text-[11px] font-bold uppercase tracking-[0.2em] text-[#1B66D1] mb-1">
                Booking Confirmed
              </div>
              <div className="font-jakarta text-sm text-[#0F172A]/65 mb-1">Your Tracking Code</div>
              <div className="font-jakarta text-3xl font-extrabold text-[#0B2252] tabular-nums tracking-tight mb-5">
                {confirmedOrder.id}
              </div>

              <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#0F172A]/08 p-4 mb-6 text-left space-y-2 font-jakarta text-[13px]">
                <div className="flex justify-between gap-3">
                  <span className="text-[#0F172A]/55">Customer</span>
                  <span className="font-semibold text-[#0F172A] text-right">
                    {confirmedOrder.name} · <span className="tabular-nums">{confirmedOrder.phone}</span>
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0F172A]/55">Service</span>
                  <span className="font-semibold text-[#0F172A] text-right">
                    {confirmedOrder.service} · {confirmedOrder.finish}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0F172A]/55">Pickup Slot</span>
                  <span className="font-semibold text-[#0F172A] text-right tabular-nums">{confirmedOrder.slot}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#0F172A]/55 shrink-0">Address</span>
                  <span className="font-semibold text-[#0F172A] text-right">{confirmedOrder.address}</span>
                </div>
                {confirmedOrder.totalPieces > 0 && (
                  <div className="flex justify-between gap-3 pt-2 border-t border-[#0F172A]/08">
                    <span className="text-[#0F172A]/55">Estimated Amount* ({confirmedOrder.totalPieces} pcs)</span>
                    <span className="font-bold text-[#1B66D1] tabular-nums">
                      AED {confirmedOrder.estimatedTotal.toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(confirmedOrder.id);
                    setCopiedId(true);
                  }}
                  className="btn-outline px-5 font-jakarta text-[13px] font-bold"
                >
                  {copiedId ? "Copied ✓" : "Copy Tracking Code"}
                </button>
                <a
                  href="#track"
                  className="btn-brand px-6 flex items-center justify-center font-jakarta text-[14px] font-bold"
                >
                  Track Your Laundry →
                </a>
                <a
                  href={confirmedOrder.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wa px-5 flex items-center justify-center font-jakarta text-[13px] font-bold"
                >
                  Send via WhatsApp
                </a>
              </div>

              <button
                type="button"
                onClick={startNewBooking}
                className="mt-6 font-jakarta text-[13px] font-semibold text-[#0F172A]/55 hover:text-[#1B66D1] transition-colors"
              >
                + Schedule Another Pickup
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="min-h-[600px] sm:min-h-[520px] flex flex-col justify-between">
              {/* STEP 1: SERVICE */}
              {step === 0 && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                    <h3 className="font-jakarta text-base font-bold text-[#0F172A]">
                      Select one or more services
                    </h3>
                    <span className="font-jakarta text-[12px] text-[#0F172A]/55">
                      Tap any cards you need
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2.5 sm:gap-3.5 mb-2">
                    {SERVICES.map((s) => {
                      const selected = form.services.includes(s.title);
                      return (
                        <button
                          type="button"
                          key={s.title}
                          onClick={() => toggleService(s.title)}
                          aria-pressed={selected}
                          className={`group relative text-left border rounded-2xl p-3.5 sm:p-5 transition-all duration-200 min-h-[48px] hover:-translate-y-1 hover:shadow-lg ${
                            selected
                              ? "bg-gradient-to-br from-[#0B2252] via-[#124CA3] to-[#1B66D1] border-[#1B66D1] text-white shadow-lg shadow-[#1B66D1]/20 hover:from-[#081A3F] hover:via-[#0F3F8A] hover:to-[#1554B0]"
                              : "bg-gradient-to-br from-white to-[#F3F7FD] border-[#0F172A]/10 text-[#0F172A] hover:from-[#0B2252] hover:via-[#124CA3] hover:to-[#1B66D1] hover:border-[#0B2252] hover:text-white hover:shadow-[#0B2252]/20"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3 mb-2.5">
                            <span
                              className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg transition-colors ${
                                selected
                                  ? "bg-white/15 text-white"
                                  : "bg-[#F3F7FD] text-[#1B66D1] group-hover:bg-white/15 group-hover:text-white"
                              }`}
                            >
                              {s.icon}
                            </span>
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-bold transition-all ${
                                selected
                                  ? "bg-white border-white text-[#1B66D1] scale-105"
                                  : "border-[#0F172A]/20 text-transparent group-hover:border-white/50"
                              }`}
                            >
                              ✓
                            </span>
                          </div>
                          <h4 className={`font-jakarta font-bold text-[15px] mb-1 transition-colors ${selected ? "text-white" : "text-[#0F172A] group-hover:text-white"}`}>
                            {s.title}
                          </h4>
                          <p className={`font-jakarta text-[13px] leading-relaxed transition-colors ${selected ? "text-white/85" : "text-[#0F172A]/60 group-hover:text-white/85"}`}>
                            {s.desc}
                          </p>
                          <div className="mt-3 pt-2.5 border-t border-current/10 flex items-center justify-between font-jakarta text-[12px] font-bold tabular-nums transition-colors">
                            <span className={selected ? "text-[#E8F1FC]" : "text-[#1B66D1] group-hover:text-[#7CC0FA]"}>{s.rateUnit}</span>
                            <span className={selected ? "text-white/75" : "text-[#0F172A]/45 group-hover:text-white/75"}>{s.turnaround}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {errors.services && (
                    <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-3">
                      {errors.services}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-7 pt-5 border-t border-[#0F172A]/08">
                    <div className="font-jakarta text-[14px] text-[#0F172A]/70 tabular-nums">
                      {selectedServices.length > 0 ? (
                        <>
                          <span className="font-bold text-[#0F172A]">{selectedServices.length} selected:</span>{" "}
                          <span className="text-[#0F172A]/65">
                            {selectedServices.map((s) => s.title).join(", ")}
                          </span>
                        </>
                      ) : (
                        "Select at least one service to continue"
                      )}
                    </div>
                    <button type="button" onClick={goNext} className="btn-brand px-8 font-jakarta text-[15px] font-bold shrink-0">
                      Continue →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: ITEMS & FINISH */}
              {step === 1 && (
                <div className="space-y-6">
                  {/* Garment Finish Choice */}
                  <div>
                    <p className="font-jakarta text-[14px] font-bold text-[#0F172A] mb-3">
                      1. How should your clothes be set?
                    </p>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {FINISH_OPTIONS.map((opt) => {
                        const active = form.finish === opt.value;
                        return (
                          <button
                            type="button"
                            key={opt.value}
                            onClick={() => update("finish", opt.value)}
                            aria-pressed={active}
                            className={`group relative text-left border rounded-2xl p-4 transition-all duration-200 min-h-[48px] flex items-center gap-3.5 hover:-translate-y-0.5 hover:shadow-md ${
                              active
                                ? "bg-gradient-to-br from-[#0B2252] to-[#1B66D1] border-[#0B2252] text-white shadow-md shadow-[#1B66D1]/20 hover:from-[#081A3F] hover:to-[#1554B0]"
                                : "bg-gradient-to-br from-white to-[#F3F7FD] border-[#0F172A]/10 text-[#0F172A] hover:from-[#0B2252] hover:to-[#1B66D1] hover:border-[#0B2252] hover:text-white"
                            }`}
                          >
                            <span
                              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                                active ? "bg-white/15 text-white" : "bg-[#F3F7FD] text-[#1B66D1] group-hover:bg-white/15 group-hover:text-white"
                              }`}
                            >
                              {opt.value === "Folded" ? (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M4 8h16v4H4z" />
                                  <path d="M4 14h16v4H4z" />
                                </svg>
                              ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M12 6a2 2 0 1 0-2-2c0 1.1.9 2 2 2v2l8 5.5a1 1 0 0 1-.56 1.83H4.56A1 1 0 0 1 4 13.5L12 8" />
                                </svg>
                              )}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className={`font-jakarta font-bold text-[15px] transition-colors ${active ? "text-white" : "text-[#0F172A] group-hover:text-white"}`}>{opt.label}</div>
                              <div className={`font-jakarta text-[12px] transition-colors ${active ? "text-white/80" : "text-[#0F172A]/60 group-hover:text-white/80"}`}>
                                {opt.desc}
                              </div>
                            </div>
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors ${
                                active ? "bg-white border-white text-[#1B66D1]" : "border-[#0F172A]/20 text-transparent group-hover:border-white/50"
                              }`}
                            >
                              ✓
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Garment Quantity Estimator */}
                  <div className="bg-[#F6F8FC] border border-[#0F172A]/10 rounded-2xl p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div>
                        <p className="font-jakarta text-[14px] font-bold text-[#0F172A]">
                          2. Add Garment Quantities <span className="font-medium text-[#0F172A]/50">(Optional for Estimate*)</span>
                        </p>
                        <p className="font-jakarta text-[12px] text-[#0F172A]/60">
                          Choose rate tier and tap + / − for instant estimate
                        </p>
                      </div>

                      {/* Apple-style Segmented Rate Tier */}
                      <div className="inline-flex bg-white p-1 rounded-xl border border-[#0F172A]/10 self-start sm:self-auto">
                        {RATE_MODES.map((m) => (
                          <button
                            key={m.key}
                            type="button"
                            onClick={() => setRateMode(m.key)}
                            className={`font-jakarta text-[12px] font-bold px-3 py-1.5 rounded-lg transition-all ${
                              rateMode === m.key
                                ? "bg-[#0B2252] text-white shadow-sm"
                                : "text-[#0F172A]/65 hover:text-[#0F172A]"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Search & Filter */}
                    <div className="flex flex-wrap items-center gap-2 mb-3">
                      <div className="relative flex-1 min-w-[180px]">
                        <input
                          type="search"
                          value={garmentQuery}
                          onChange={(e) => setGarmentQuery(e.target.value)}
                          placeholder="Search garment (e.g. Shirt, Abaya, Kandura)..."
                          aria-label="Search garments"
                          className="w-full font-jakarta text-base sm:text-[13px] pl-3.5 pr-3 py-2 rounded-xl border border-[#0F172A]/12 bg-white text-[#0F172A] placeholder:text-[#0F172A]/40 focus:outline-none focus:border-[#1B66D1]"
                        />
                      </div>
                      {totalPieces > 0 && (
                        <button
                          type="button"
                          onClick={() => setOnlySelected((v) => !v)}
                          className={`font-jakarta text-[12px] font-bold px-3 py-2 rounded-xl border transition-colors ${
                            onlySelected
                              ? "bg-[#1B66D1] border-[#1B66D1] text-white"
                              : "bg-white border-[#0F172A]/12 text-[#0F172A]/75 hover:border-[#1B66D1]"
                          }`}
                        >
                          Selected ({totalPieces})
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[#0F172A]/06 bg-white rounded-xl border border-[#0F172A]/08">
                      {filteredGarments.length === 0 ? (
                        <div className="py-8 text-center font-jakarta text-[13px] text-[#0F172A]/55">
                          No matching garments found.
                        </div>
                      ) : (
                        filteredGarments.map((g) => {
                          const qty = quantities[g.item] ?? 0;
                          const rate = getUnitRate(g, rateMode) ?? 0;
                          return (
                            <div
                              key={g.item}
                              className={`px-3.5 sm:px-4 py-2.5 flex items-center justify-between gap-3 transition-colors ${
                                qty > 0 ? "bg-[#F4F8FE]" : ""
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="font-jakarta font-semibold text-[14px] text-[#0F172A]">
                                  {g.item}
                                  {g.detailed && <span className="text-[#1B66D1]">*</span>}
                                </div>
                                <div className="font-jakarta text-[12px] text-[#0F172A]/55 tabular-nums">
                                  AED {rate.toFixed(2)} / pc
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => adjustQty(g.item, -1)}
                                  disabled={qty === 0}
                                  aria-label={`Decrease ${g.item}`}
                                  className="w-8 h-8 rounded-full border border-[#0F172A]/15 bg-white hover:bg-[#E8F1FC] disabled:opacity-35 font-bold text-[#0F172A] flex items-center justify-center transition-colors"
                                >
                                  −
                                </button>
                                <span className="w-6 text-center font-jakarta font-bold text-[14px] tabular-nums text-[#0F172A]">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustQty(g.item, 1)}
                                  aria-label={`Increase ${g.item}`}
                                  className="w-8 h-8 rounded-full border border-[#1B66D1] bg-[#1B66D1] hover:bg-[#124CA3] text-white font-bold flex items-center justify-center transition-colors"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {totalPieces > 0 && (
                      <div className="mt-3.5 pt-3.5 border-t border-[#0F172A]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                        <span className="font-jakarta text-[14px] font-bold text-[#0F172A] tabular-nums">
                          Estimated Amount* ({totalPieces} pcs):{" "}
                          <span className="text-[#1B66D1]">AED {estimatedTotal.toFixed(2)}</span>
                        </span>
                        <span className="font-jakarta text-[11px] text-[#0F172A]/60">
                          {ESTIMATED_PRICE_DISCLAIMER}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#0F172A]/08">
                    <button type="button" onClick={goBack} className="btn-outline px-7 font-jakarta text-[14px] font-bold">
                      ← Back
                    </button>
                    <button type="button" onClick={goNext} className="btn-brand px-8 font-jakarta text-[15px] font-bold">
                      {totalPieces > 0 ? `Continue (${totalPieces} pcs) →` : "Skip & Schedule →"}
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: SCHEDULE & ADDRESS */}
              {step === 2 && (
                <div className="space-y-6">
                  {/* Contact & Address Block */}
                  <div className="bg-[#F6F8FC] border border-[#0F172A]/10 rounded-2xl p-4 sm:p-6">
                    <h3 className="font-jakarta text-[14px] font-bold text-[#0F172A] mb-4">
                      1. Contact &amp; Doorstep Address
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="dc-name" className={labelClass}>
                          Name
                        </label>
                        <input
                          id="dc-name"
                          type="text"
                          autoComplete="name"
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="Full name"
                          className={inputClass}
                          aria-invalid={Boolean(errors.name)}
                        />
                        {errors.name && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.name}</p>}
                      </div>

                      <div>
                        <label htmlFor="dc-phone" className={labelClass}>
                          Phone / WhatsApp
                        </label>
                        <input
                          id="dc-phone"
                          type="tel"
                          autoComplete="tel"
                          value={form.phone}
                          onChange={(e) => update("phone", e.target.value)}
                          placeholder="+971 5X XXX XXXX"
                          className={inputClass}
                          aria-invalid={Boolean(errors.phone)}
                        />
                        {errors.phone && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.phone}</p>}
                      </div>

                      <div>
                        <label htmlFor="dc-flat" className={labelClass}>
                          Flat / Villa Number
                        </label>
                        <input
                          id="dc-flat"
                          type="text"
                          value={form.flatVilla}
                          onChange={(e) => update("flatVilla", e.target.value)}
                          placeholder="e.g. Flat 204 or Villa 12"
                          className={inputClass}
                          aria-invalid={Boolean(errors.flatVilla)}
                        />
                        {errors.flatVilla && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.flatVilla}</p>}
                      </div>

                      <div>
                        <label htmlFor="dc-building" className={labelClass}>
                          Building Name
                        </label>
                        <input
                          id="dc-building"
                          type="text"
                          value={form.buildingName}
                          onChange={(e) => update("buildingName", e.target.value)}
                          placeholder="e.g. W-2, Russia Cluster"
                          className={inputClass}
                          aria-invalid={Boolean(errors.buildingName)}
                        />
                        {errors.buildingName && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.buildingName}</p>}
                      </div>

                      <div>
                        <label htmlFor="dc-street" className={labelClass}>
                          Street
                        </label>
                        <input
                          id="dc-street"
                          type="text"
                          value={form.street}
                          onChange={(e) => update("street", e.target.value)}
                          placeholder="Street name or number"
                          className={inputClass}
                          aria-invalid={Boolean(errors.street)}
                        />
                        {errors.street && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.street}</p>}
                      </div>

                      <div>
                        <label htmlFor="dc-area" className={labelClass}>
                          Area
                        </label>
                        <input
                          id="dc-area"
                          type="text"
                          value={form.area}
                          onChange={(e) => update("area", e.target.value)}
                          placeholder="e.g. International City, Dubai"
                          className={inputClass}
                          aria-invalid={Boolean(errors.area)}
                        />
                        {errors.area && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-1">{errors.area}</p>}
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="dc-landmark" className={labelClass}>
                          Landmark (Optional)
                        </label>
                        <input
                          id="dc-landmark"
                          type="text"
                          value={form.landmark}
                          onChange={(e) => update("landmark", e.target.value)}
                          placeholder="Near supermarket, mosque, or cluster entrance"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Date & Time Picker Block */}
                  <div className="bg-[#F6F8FC] border border-[#0F172A]/10 rounded-2xl p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <h3 className="font-jakarta text-[14px] font-bold text-[#0F172A]">
                        2. Pickup Date &amp; Time <span className="font-medium text-[#0F172A]/50">(6:00 PM – 10:00 PM)</span>
                      </h3>
                      {pickupDate && pickupWindow && (
                        <span className="font-jakarta text-[12px] font-bold text-[#1B66D1] bg-[#E8F1FC] px-3 py-1 rounded-full tabular-nums">
                          {pickupDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · {pickupWindow}
                        </span>
                      )}
                    </div>
                    <DatePicker
                      selectedDate={pickupDate}
                      selectedWindow={pickupWindow}
                      onSelectDate={(date) => {
                        setPickupDate(date);
                        setErrors((e) => ({ ...e, slot: undefined }));
                      }}
                      onSelectWindow={(w) => {
                        setPickupWindow(w);
                        setErrors((e) => ({ ...e, slot: undefined }));
                      }}
                    />
                    {errors.slot && <p className="font-jakarta text-[12px] font-semibold text-[#B3261E] mt-2">{errors.slot}</p>}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button type="button" onClick={goBack} className="btn-outline px-7 font-jakarta text-[14px] font-bold">
                      ← Back
                    </button>
                    <button type="button" onClick={goNext} className="btn-brand px-8 font-jakarta text-[15px] font-bold">
                      Review Order →
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: CONFIRM */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Service & Finish Card */}
                    <div className="border border-[#0F172A]/10 bg-[#F6F8FC] rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-jakarta text-[11px] font-bold tracking-[0.16em] uppercase text-[#1B66D1]">
                          Service &amp; Finish
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(0)}
                          className="font-jakarta text-[12px] font-bold text-[#1B66D1] hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="font-jakarta text-[15px] font-bold text-[#0F172A] mb-1">
                        {selectedServices.length > 0
                          ? selectedServices.map((s) => s.title).join(", ")
                          : RATE_MODES.find((m) => m.key === rateMode)?.label}
                      </div>
                      <div className="font-jakarta text-[13px] text-[#0F172A]/65">
                        Finish: <span className="font-semibold text-[#0F172A]">{form.finish}</span>
                      </div>
                    </div>

                    {/* Pickup & Address Card */}
                    <div className="border border-[#0F172A]/10 bg-[#F6F8FC] rounded-2xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-jakarta text-[11px] font-bold tracking-[0.16em] uppercase text-[#1B66D1]">
                          Pickup Details
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="font-jakarta text-[12px] font-bold text-[#1B66D1] hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                      <div className="font-jakarta text-[14px] font-bold text-[#0F172A] tabular-nums mb-1">
                        {pickupDate?.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · {pickupWindow}
                      </div>
                      <div className="font-jakarta text-[13px] text-[#0F172A]/70 leading-snug">
                        {form.name} · <span className="tabular-nums">{form.phone}</span>
                        <br />
                        {formatAddress()}
                      </div>
                    </div>
                  </div>

                  {/* Estimated Rates Card */}
                  <div className="border border-[#0F172A]/10 bg-[#F6F8FC] rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <span className="font-jakarta text-[11px] font-bold tracking-[0.16em] uppercase text-[#0F172A]">
                        Estimated Amount*
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="font-jakarta text-[12px] font-bold text-[#1B66D1] hover:underline"
                        >
                          Edit Items
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirmRates((v) => !v)}
                          className="font-jakarta text-[12px] font-bold text-[#1B66D1] bg-white border border-[#1B66D1]/25 px-3 py-1 rounded-full hover:bg-[#1B66D1] hover:text-white transition-colors"
                        >
                          {showConfirmRates ? "Hide Estimated Rates" : "Get Estimated Rates"}
                        </button>
                      </div>
                    </div>

                    {showConfirmRates && (
                      itemizedEstimate.length > 0 ? (
                        <div className="bg-white rounded-xl border border-[#0F172A]/08 p-4 space-y-2">
                          {itemizedEstimate.map((row) => (
                            <div key={row.item} className="flex items-center justify-between text-[14px] font-jakarta">
                              <span className="text-[#0F172A]/85">
                                {row.item}
                                {row.detailed && <span className="text-[#1B66D1]">*</span>} × {row.qty}
                              </span>
                              <span className="font-bold text-[#0F172A] tabular-nums">AED {row.subtotal.toFixed(2)}</span>
                            </div>
                          ))}
                          <div className="pt-2.5 mt-2.5 border-t border-[#0F172A]/10 flex items-center justify-between">
                            <span className="font-jakarta font-bold text-[#0F172A] text-base">Estimated Amount*</span>
                            <span className="font-jakarta font-extrabold text-[#1B66D1] text-lg tabular-nums">
                              AED {estimatedTotal.toFixed(2)}
                            </span>
                          </div>
                          <p className="font-jakarta text-[12px] text-[#0F172A]/60 pt-1">
                            {ESTIMATED_PRICE_DISCLAIMER}
                          </p>
                        </div>
                      ) : (
                        <div className="bg-white rounded-xl border border-[#0F172A]/08 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <div className="font-jakarta text-[14px] font-semibold text-[#0F172A]">
                              No garment quantities added yet — starting from AED 2.00* per piece.
                            </div>
                            <p className="font-jakarta text-[12px] text-[#0F172A]/60 mt-0.5">
                              {ESTIMATED_PRICE_DISCLAIMER}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="font-jakarta text-[13px] font-bold text-[#1B66D1] hover:underline shrink-0"
                          >
                            Add Quantities →
                          </button>
                        </div>
                      )
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 justify-between pt-2">
                    <button type="button" onClick={goBack} className="btn-outline w-full sm:w-auto px-7 font-jakarta text-[14px] font-bold">
                      ← Back
                    </button>
                    <div className="w-full sm:w-auto flex flex-col sm:items-end gap-1.5">
                      <button type="submit" className="btn-brand w-full sm:w-auto flex items-center justify-center gap-2 px-9 font-jakarta text-[15px] font-bold shadow-md shadow-[#1B66D1]/20">
                        Confirm Pickup Booking ✓
                      </button>
                      <span className="font-jakarta text-[11px] text-[#0F172A]/50 text-center sm:text-right">
                        No upfront payment · Pay on delivery
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
