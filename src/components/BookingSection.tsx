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
    "w-full font-jakarta text-[0.95rem] px-4 py-3 rounded-xl border border-[#1B365D]/15 bg-white text-[#1B365D] placeholder:text-[#1B365D]/35 focus:outline-none focus:border-[#0B6CB5] transition-colors";
  const labelClass =
    "font-jakarta text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B365D]/65 mb-2 block";

  return (
    <section id="book" className="relative py-16 sm:py-24 lg:py-32 bg-[#F6FAFE] overflow-hidden">
      <div className="max-w-3xl mx-auto px-6 lg:px-10 relative z-10">
        <div className="reveal flex items-center justify-center gap-4 mb-6">
          <div className="w-10 h-px bg-[#0B6CB5]" />
          <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
            Book A Pickup
          </span>
          <div className="w-10 h-px bg-[#0B6CB5]" />
        </div>
        <h2
          className="reveal font-cinzel text-[#1B365D] font-bold leading-tight mb-4 text-center"
          style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}
        >
          Schedule Doorstep Pickup
        </h2>
        <p className="reveal font-jakarta text-[#1B365D]/55 text-[0.93rem] leading-[1.75] max-w-md mx-auto text-center mb-10">
          Pick your services, enter your exact building details, and confirm your time slot on WhatsApp.
        </p>

        <div className="reveal flex items-center justify-center gap-2 sm:gap-3 mb-10">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2 sm:gap-3">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-cinzel text-xs font-bold border transition-colors duration-300 ${
                    i < step
                      ? "bg-[#1B365D] border-[#1B365D] text-white"
                      : i === step
                        ? "bg-[#0B6CB5] border-[#0B6CB5] text-white"
                        : "bg-transparent border-[#1B365D]/15 text-[#1B365D]/30"
                  }`}
                >
                  {i < step ? "✓" : i + 1}
                </div>
                <span
                  className={`font-jakarta text-[10px] tracking-wide uppercase ${
                    i <= step ? "text-[#1B365D] font-semibold" : "text-[#1B365D]/35"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-6 sm:w-10 h-px ${i < step ? "bg-[#1B365D]" : "bg-[#1B365D]/15"}`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="reveal" noValidate>
          {step === 0 && (
            <div>
              <p className="font-jakarta text-[11px] text-[#1B365D]/45 mb-4">Select one or more services</p>
              <div className="grid sm:grid-cols-2 gap-4 mb-2">
                {SERVICES.map((s) => {
                  const selected = form.services.includes(s.title);
                  return (
                    <button
                      type="button"
                      key={s.title}
                      onClick={() => toggleService(s.title)}
                      aria-pressed={selected}
                      className={`service-card relative text-left border rounded-2xl p-5 transition-colors ${
                        selected ? "bg-[#1B365D] border-[#1B365D]" : "bg-white border-[#1B365D]/10"
                      }`}
                    >
                      <div
                        className={`absolute top-4 right-4 w-5 h-5 rounded-md border flex items-center justify-center text-[10px] transition-colors ${
                          selected
                            ? "bg-[#5CC2F2] border-[#5CC2F2] text-[#0F223D]"
                            : "border-[#1B365D]/20 text-transparent"
                        }`}
                      >
                        ✓
                      </div>
                      <div className={`sc-icon text-xl mb-3 transition-colors ${selected ? "text-[#5CC2F2]" : "text-[#0B6CB5]"}`}>
                        {s.icon}
                      </div>
                      <h3
                        className={`sc-title font-cinzel font-semibold text-[0.88rem] mb-1.5 leading-snug transition-colors pr-6 ${
                          selected ? "text-white" : "text-[#1B365D]"
                        }`}
                      >
                        {s.title}
                      </h3>
                      <p
                        className={`sc-desc font-jakarta text-[0.78rem] leading-[1.6] transition-colors ${
                          selected ? "text-white/70" : "text-[#1B365D]/55"
                        }`}
                      >
                        {s.desc}
                      </p>
                      <p
                        className={`sc-meta font-jakarta text-[0.75rem] font-semibold mt-2.5 ${
                          selected ? "text-[#5CC2F2]" : "text-[#0B6CB5]"
                        }`}
                      >
                        {s.rateUnit} · {s.turnaround}
                      </p>
                    </button>
                  );
                })}
              </div>
              {errors.services && <p className="font-jakarta text-[12px] text-[#B3261E] mb-4">{errors.services}</p>}
              <div className="flex items-center justify-between mt-6">
                <p className="font-jakarta text-[0.85rem] text-[#1B365D]/65">
                  {selectedServices.length > 0
                    ? `${selectedServices.length} service${selectedServices.length > 1 ? "s" : ""} selected`
                    : "No services selected"}
                </p>
                <button
                  type="button"
                  onClick={goNext}
                  className="btn-primary px-8 py-4 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="grid sm:grid-cols-2 gap-4">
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
                {errors.name && <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="dc-phone" className={labelClass}>
                  Phone / WhatsApp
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
                {errors.phone && <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.phone}</p>}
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
                {errors.flatVilla && <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.flatVilla}</p>}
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
                {errors.buildingName && (
                  <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.buildingName}</p>
                )}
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
                {errors.street && <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.street}</p>}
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
                {errors.area && <p className="font-jakarta text-[12px] text-[#B3261E] mt-1">{errors.area}</p>}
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

              <div className="sm:col-span-2 mt-1">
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
                {errors.slot && <p className="font-jakarta text-[12px] text-[#B3261E] mt-2">{errors.slot}</p>}
              </div>

              <div className="sm:col-span-2 flex items-center justify-between mt-2">
                <button
                  type="button"
                  onClick={goBack}
                  className="btn-outline px-7 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="btn-primary px-8 py-4 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="border border-[#1B365D]/10 bg-white rounded-3xl p-8 mb-8">
                <div className="font-jakarta text-[10px] tracking-[0.25em] uppercase text-[#1B365D]/45 mb-5">
                  Booking Summary
                </div>
                <dl className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <dt className="font-jakarta text-[11px] text-[#1B365D]/50 mb-1">Services</dt>
                    <dd className="font-jakarta text-[0.9rem] font-semibold text-[#1B365D]">
                      {selectedServices.map((s) => s.title).join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[11px] text-[#1B365D]/50 mb-1">Name</dt>
                    <dd className="font-jakarta text-[0.9rem] font-semibold text-[#1B365D]">{form.name}</dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[11px] text-[#1B365D]/50 mb-1">Phone</dt>
                    <dd className="font-jakarta text-[0.9rem] font-semibold text-[#1B365D]">{form.phone}</dd>
                  </div>
                  <div>
                    <dt className="font-jakarta text-[11px] text-[#1B365D]/50 mb-1">Pickup Slot</dt>
                    <dd className="font-jakarta text-[0.9rem] font-semibold text-[#1B365D]">
                      {pickupDate?.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} ·{" "}
                      {pickupWindow}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-jakarta text-[11px] text-[#1B365D]/50 mb-1">Pickup Address</dt>
                    <dd className="font-jakarta text-[0.9rem] font-semibold text-[#1B365D]">{formatAddress()}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
                <button
                  type="button"
                  onClick={goBack}
                  className="btn-outline w-full sm:w-auto px-7 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-wa w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
                >
                  Confirm on WhatsApp
                </button>
              </div>
            </div>
          )}

          {confirmedId && (
            <p className="font-jakarta text-[0.85rem] text-[#1B365D]/65 text-center mt-6">
              Order <span className="font-semibold text-[#1B365D]">{confirmedId}</span> created. Track it below.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
