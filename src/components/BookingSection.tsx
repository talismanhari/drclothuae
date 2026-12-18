import { useState, type FormEvent } from "react";
import { SERVICES } from "@/lib/services";
import { createOrder } from "@/lib/orders";
import { buildWhatsAppUrl } from "@/lib/contact";
import DatePicker from "@/components/DatePicker";

type FormState = {
  name: string;
  phone: string;
  flatVilla: string;
  buildingName: string;
  street: string;
  area: string;
  landmark: string;
  services: string[];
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
};

const PHONE_PATTERN = /^\+?[\d\s()-]{7,}$/;
const STEPS = ["Service", "Schedule", "Confirm"];

export default function BookingSection() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [pickupDate, setPickupDate] = useState<Date | null>(null);
  const [pickupWindow, setPickupWindow] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmedId, setConfirmedId] = useState<string | undefined>(undefined);

  const selectedServices = SERVICES.filter((s) => form.services.includes(s.title));

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function toggleService(title: string) {
    setForm((f) => ({
      ...f,
      services: f.services.includes(title) ? f.services.filter((t) => t !== title) : [...f.services, title],
    }));
    setErrors((e) => ({ ...e, services: undefined }));
  }

  function validateStep(index: number): FormErrors {
    const next: FormErrors = {};
    if (index === 0) {
      if (form.services.length === 0) next.services = "Pick at least one service.";
    }
    if (index === 1) {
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

  function goNext() {
    const validationErrors = validateStep(step);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function goBack() {
    setStep((s) => Math.max(s - 1, 0));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validateStep(1);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStep(1);
      return;
    }

    const slotLabel = `${pickupDate!.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} · ${pickupWindow}`;
    const fullAddress = formatAddress();

    const order = createOrder({
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: fullAddress,
      service: selectedServices.map((s) => s.title).join(", "),
      slot: slotLabel,
      price: 0,
    });

    const message =
      `Hello DoctorCloth Dubai, I'd like to schedule a doorstep pickup.\n\n` +
      `Order: ${order.id}\n` +
      `Name: ${order.name}\n` +
      `Phone: ${order.phone}\n` +
      `Service: ${order.service}\n` +
      `Pickup slot: ${order.slot}\n` +
      `Flat/Villa: ${form.flatVilla.trim()}\n` +
      `Building: ${form.buildingName.trim()}\n` +
      `Street: ${form.street.trim()}\n` +
      `Area: ${form.area.trim()}` +
      (form.landmark.trim() ? `\nLandmark: ${form.landmark.trim()}` : "");

    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");

    setConfirmedId(order.id);
    setForm(INITIAL);
    setPickupDate(null);
    setPickupWindow(null);
    setStep(0);

    requestAnimationFrame(() => {
      document.getElementById("track")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const inputClass =
    "w-full font-jakarta text-base px-4 py-3 min-h-[48px] rounded-xl border border-[#0F172A]/15 bg-[#F3F6FA] text-[#0F172A] placeholder:text-[#0F172A]/45 focus:outline-none focus:border-[#1B66D1] focus:bg-white transition-colors";
  const labelClass =
    "font-jakarta text-[12px] font-bold tracking-[0.16em] uppercase text-[#0F172A]/75 mb-2 block";

  return (
    <section id="book" className="relative py-16 sm:py-24 bg-white overflow-hidden">
      <div className="max-w-3xl mx-auto px-4 sm:px-8 relative z-10">
        <div className="text-center mb-3">
          <span className="font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase text-[#1B66D1]">
            ( BOOK A PICKUP )
          </span>
        </div>
        <h2
          className="font-jakarta font-extrabold text-[#0F172A] tracking-tight leading-tight mb-4 text-center"
          style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.75rem)" }}
        >
          Schedule Your Laundry
        </h2>
        <p className="font-jakarta text-[#0F172A]/70 text-base leading-relaxed max-w-md mx-auto text-center mb-10">
          Pick a service and a pickup window. We'll confirm on WhatsApp and get moving.
        </p>

        {/* 3-Step Indicator (WashLab structure, DoctorCloth theme) */}
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-10">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2 sm:gap-3">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-jakarta text-xs font-bold border transition-colors duration-200 tabular-nums ${
                    i < step
                      ? "bg-[#0B2252] border-[#0B2252] text-white"
                      : i === step
                        ? "bg-[#1B66D1] border-[#1B66D1] text-white"
                        : "bg-[#F3F6FA] border-[#0F172A]/15 text-[#0F172A]/45"
                  }`}
                >
                  {i < step ? "✓" : i + 1}
                </div>
                <span
                  className={`font-jakarta text-[11px] tracking-wide uppercase ${
                    i <= step ? "text-[#0F172A] font-bold" : "text-[#0F172A]/45"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-8 sm:w-12 h-px ${i < step ? "bg-[#0B2252]" : "bg-[#0F172A]/15"}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {step === 0 && (
            <div>
              <p className="font-jakarta text-[13px] font-semibold text-[#0F172A]/65 mb-4">
                Select one or more services
              </p>
              <div className="grid sm:grid-cols-2 gap-4 mb-2">
                {SERVICES.map((s) => {
                  const selected = form.services.includes(s.title);
                  return (
                    <button
                      type="button"
                      key={s.title}
                      onClick={() => toggleService(s.title)}
                      aria-pressed={selected}
                      className={`relative text-left border rounded-2xl p-5 transition-colors min-h-[48px] ${
                        selected
                          ? "bg-[#1B66D1] border-[#1B66D1] text-white shadow-md"
                          : "bg-[#F3F6FA] border-[#0F172A]/10 text-[#0F172A] hover:border-[#1B66D1]/50"
                      }`}
                    >
                      <div
                        className={`absolute top-4 right-4 w-5 h-5 rounded-md border flex items-center justify-center text-[11px] font-bold transition-colors ${
                          selected
                            ? "bg-white border-white text-[#1B66D1]"
                            : "border-[#0F172A]/20 text-transparent"
                        }`}
                      >
                        ✓
                      </div>
                      <div className={`text-xl mb-2.5 ${selected ? "text-white" : "text-[#1B66D1]"}`}>{s.icon}</div>
                      <h3 className={`font-jakarta font-bold text-base mb-1.5 pr-6 ${selected ? "text-white" : "text-[#0F172A]"}`}>
                        {s.title}
                      </h3>
                      <p className={`font-jakarta text-[14px] leading-relaxed ${selected ? "text-white/85" : "text-[#0F172A]/65"}`}>
                        {s.desc}
                      </p>
                      <p className={`font-jakarta text-[13px] font-bold mt-2.5 tabular-nums ${selected ? "text-[#E8F1FC]" : "text-[#1B66D1]"}`}>
                        {s.rateUnit} · {s.turnaround}
                      </p>
                    </button>
                  );
                })}
              </div>
              {errors.services && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mb-4">{errors.services}</p>}

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#0F172A]/08">
                <p className="font-jakarta text-[15px] font-medium text-[#0F172A]/75 tabular-nums">
                  {selectedServices.length > 0 ? `${selectedServices.length} selected` : "No services selected"}
                </p>
                <button type="button" onClick={goNext} className="btn-brand px-8 font-jakarta text-[15px] font-bold">
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="bg-[#F3F6FA]/60 border border-[#0F172A]/10 rounded-2xl p-5 sm:p-7 grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="dc-name" className={labelClass}>
                  Name
                </label>
                <input
                  id="dc-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="Full name"
                  className={inputClass}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="dc-phone" className={labelClass}>
                  Phone
                </label>
                <input
                  id="dc-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  placeholder="+971 5X XXX XXXX"
                  className={inputClass}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.phone}</p>}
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
                {errors.flatVilla && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.flatVilla}</p>}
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
                {errors.buildingName && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.buildingName}</p>}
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
                {errors.street && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.street}</p>}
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
                {errors.area && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-1">{errors.area}</p>}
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

              <div className="sm:col-span-2">
                <span className={labelClass}>Pickup Date &amp; Time (9:30 AM – 11:00 PM)</span>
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
                {errors.slot && <p className="font-jakarta text-[13px] font-semibold text-[#B3261E] mt-2">{errors.slot}</p>}
              </div>

              <div className="sm:col-span-2 flex items-center justify-between mt-2">
                <button type="button" onClick={goBack} className="btn-outline px-7 font-jakarta text-[14px] font-bold">
                  Back
                </button>
                <button type="button" onClick={goNext} className="btn-brand px-8 font-jakarta text-[15px] font-bold">
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="border border-[#0F172A]/10 bg-[#F3F6FA] rounded-2xl p-6 sm:p-8 mb-6">
                <div className="font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase text-[#1B66D1] mb-5">
                  Booking Summary
                </div>
                <dl className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <dt className="font-jakarta text-[12px] text-[#0F172A]/55 mb-1">Services</dt>
                    <dd className="font-jakarta text-base font-bold text-[#0F172A]">
                      {selectedServices.map((s) => s.title).join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[12px] text-[#0F172A]/55 mb-1">Name</dt>
                    <dd className="font-jakarta text-base font-bold text-[#0F172A]">{form.name}</dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[12px] text-[#0F172A]/55 mb-1">Phone</dt>
                    <dd className="font-jakarta text-base font-bold text-[#0F172A] tabular-nums">{form.phone}</dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[12px] text-[#0F172A]/55 mb-1">Pickup Slot</dt>
                    <dd className="font-jakarta text-base font-bold text-[#0F172A] tabular-nums">
                      {pickupDate?.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} ·{" "}
                      {pickupWindow}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-jakarta text-[12px] text-[#0F172A]/55 mb-1">Pickup Address</dt>
                    <dd className="font-jakarta text-base font-bold text-[#0F172A]">{formatAddress()}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
                <button type="button" onClick={goBack} className="btn-outline w-full sm:w-auto px-7 font-jakarta text-[14px] font-bold">
                  Back
                </button>
                <button type="submit" className="btn-wa w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 font-jakarta text-[15px] font-bold">
                  Confirm on WhatsApp
                </button>
              </div>
            </div>
          )}

          {confirmedId && (
            <p className="font-jakarta text-base text-[#0F172A]/80 text-center mt-6">
              Order <span className="font-bold text-[#1B66D1] tabular-nums">{confirmedId}</span> confirmed. Tracking below.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
