import { useEffect, useState, type FormEvent } from "react";
import {
  WA,
  TEL,
  PHONE_DISPLAY,
  ADDRESS_LINE,
  HOURS_LABEL,
  DOMAIN,
} from "@/lib/contact";
import { ESTIMATED_PRICE_DISCLAIMER, SERVICES } from "@/lib/services";
import { getStoredTestimonials, addTestimonial, type Testimonial } from "@/lib/testimonials";
import BookingSection from "@/components/BookingSection";
import TrackingSection from "@/components/TrackingSection";
import BundleOffersCarousel from "@/components/BundleOffersCarousel";
import ChatBot from "@/components/ChatBot";
import InteractiveBubbles from "@/components/InteractiveBubbles";
import ChristmasSnowOverlay, { ChristmasFooterFrost, ChristmasLogoHat } from "@/components/ChristmasSnowOverlay";
import DynamicRouteMap from "@/components/DynamicRouteMap";
import logo from "@/assets/logo.png";

const WARDROBE_GALLERY = [
  { label: "Abaya & Sheila", src: "/garments/abaya.jpg" },
  { label: "Bisht", src: "/garments/bisht.jpg" },
  { label: "Kandura / Thobe", src: "/garments/kandura.jpg" },
  { label: "Tailored Suits", src: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=750&fit=crop&auto=format" },
  { label: "Crisp Shirts", src: "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?w=600&h=750&fit=crop&auto=format" },
  { label: "Delicate Dresses", src: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=750&fit=crop&auto=format" },
  { label: "Curtains", src: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&h=750&fit=crop&auto=format" },
  { label: "Carpets & Rugs", src: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=600&h=750&fit=crop&auto=format" },
];

const PROMISE_SLIDES = [
  { caption: "Steam Pressing & Finishing", src: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=720&h=720&fit=crop&auto=format" },
  { caption: "Kandura Care", src: "/garments/kandura.jpg" },
  { caption: "Wash & Drum Cycle", src: "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=720&h=720&fit=crop&auto=format" },
  { caption: "Abaya & Sheila", src: "/garments/abaya.jpg" },
  { caption: "Freshly Folded Stacks", src: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=720&h=720&fit=crop&auto=format" },
  { caption: "Emirati Bisht Care", src: "/garments/bisht.jpg" },
  { caption: "Dry Cleaning Rack", src: "https://images.unsplash.com/photo-1561053720-76cd73ff22c3?w=720&h=720&fit=crop&auto=format" },
  { caption: "Commercial Wash Care", src: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=720&h=720&fit=crop&auto=format" },
  { caption: "Neatly Folded Shirts", src: "https://images.unsplash.com/photo-1635274605638-d44babc08a4f?w=720&h=720&fit=crop&auto=format" },
];

const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: "s1",
    quote: "Pickup in Russia Cluster was right on time and my shirts came back crisp within 24 hours. Super easy WhatsApp booking.",
    name: "Tariq Al Mansoori",
    role: "Russia Cluster",
    rating: 5,
  },
  {
    id: "s2",
    quote: "They checked every care label on my silk dresses before cleaning. Consistent quality and polite delivery staff.",
    name: "Neha Sharma",
    role: "England Cluster",
    rating: 5,
  },
  {
    id: "s3",
    quote: "Used DoctorCloth for both dry cleaning and minor zip repairs. Saved me two separate trips and everything arrived neatly tagged.",
    name: "Omar Farooq",
    role: "Spain Cluster",
    rating: 5,
  },
  {
    id: "s4",
    quote: "Curtain cleaning made our apartment feel fresh again. Reliable pickup and delivery even late in the evening.",
    name: "Elena Petrova",
    role: "Warsan 4",
    rating: 5,
  },
  {
    id: "s5",
    quote: "Great steam pressing for abayas and formal wear. Open until 11 PM which helps a lot after work.",
    name: "Ayesha Siddiqui",
    role: "Dubai Silicon Oasis",
    rating: 5,
  },
  {
    id: "s6",
    quote: "Fast turnaround, careful garment handling, and responsive on WhatsApp whenever I need an urgent pickup.",
    name: "Rami Haddad",
    role: "Dragon Mart Area",
    rating: 5,
  },
];

/* ── Icons ── */
const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.19 1.22 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.55-.55a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" />
  </svg>
);

const WAIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const CheckIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const PinIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const ClockIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

export default function App() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [tName, setTName] = useState("");
  const [tRole, setTRole] = useState("");
  const [tQuote, setTQuote] = useState("");
  const [tRating, setTRating] = useState(5);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("");
  const [promiseIdx, setPromiseIdx] = useState(0);
  const [promisePaused, setPromisePaused] = useState(false);

  useEffect(() => {
    if (promisePaused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      setPromiseIdx((i) => (i + 1) % PROMISE_SLIDES.length);
    }, 3500);
    return () => clearInterval(t);
  }, [promisePaused]);

  useEffect(() => {
    setTestimonials([...getStoredTestimonials(), ...SEED_TESTIMONIALS]);
  }, []);

  useEffect(() => {
    const ids = ["book", "track", "why", "services", "pricing", "contact"];
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  function submitTestimonial(e: FormEvent) {
    e.preventDefault();
    if (!tName.trim() || !tQuote.trim()) return;
    const t = addTestimonial({
      name: tName.trim(),
      role: tRole.trim() || "Verified Customer",
      quote: tQuote.trim(),
      rating: tRating,
    });
    setTestimonials((list) => [t, ...list]);
    setTName("");
    setTRole("");
    setTQuote("");
    setTRating(5);
  }

  const navLinks: [string, string][] = [
    ["Book Now", "#book"],
    ["Track Order", "#track"],
    ["Services", "#services"],
    ["Why Us", "#why"],
    ["Pricing", "#pricing"],
    ["Contact", "#contact"],
  ];

  const featuredTestimonial = testimonials[0] ?? SEED_TESTIMONIALS[0];

  return (
    <div className="relative min-h-dvh bg-white text-[#0F172A] overflow-x-clip">
      <ChristmasSnowOverlay />
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* ════════════════════════════════════════
          HERO + FLOATING PILL NAVBAR
      ════════════════════════════════════════ */}
      <div className="sky-hero relative pb-14 sm:pb-20 overflow-hidden">
        <InteractiveBubbles />
        {/* Floating Glass Pill Navbar */}
        <header className="sticky top-0 z-50 px-4 pt-4">
          <div className="max-w-6xl mx-auto bg-[#0B2252]/85 backdrop-blur-md border border-white/20 rounded-full px-4 sm:px-5 py-2 flex items-center justify-between gap-4 shadow-lg">
            <a href="#" aria-label="DoctorCloth home" className="flex items-center py-0.5 shrink-0">
              <span className="relative inline-flex items-center">
                <img src={logo} alt="DoctorCloth" className="h-9 sm:h-10 w-auto object-contain" />
                <ChristmasLogoHat />
              </span>
            </a>

            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map(([label, href]) => {
                const isActive = activeSection === href;
                return (
                  <a
                    key={label}
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`font-jakarta text-[13px] px-3.5 py-2 rounded-full transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-white/20 text-white font-semibold"
                        : "text-white/85 font-medium hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={TEL}
                className="bg-white text-[#0F172A] hover:bg-[#E8F1FC] transition-colors rounded-full px-4 sm:px-5 py-2.5 min-h-[42px] font-jakarta text-[13px] font-bold flex items-center gap-2 tabular-nums shadow-sm"
              >
                <PhoneIcon />
                <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
                <span className="sm:hidden">Call</span>
              </a>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full bg-white/15 text-white"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  {menuOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                </svg>
              </button>
            </div>
          </div>

          {menuOpen && (
            <nav className="lg:hidden max-w-6xl mx-auto mt-2 rounded-2xl bg-[#0B2252]/95 backdrop-blur-md border border-white/20 px-4 py-3 flex flex-col gap-1 text-white">
              {navLinks.map(([label, href]) => {
                const isActive = activeSection === href;
                return (
                  <a
                    key={label}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`font-jakarta text-[15px] font-semibold px-3 py-3 rounded-xl transition-colors ${
                      isActive ? "bg-white/20 text-white" : "text-white/85 hover:bg-white/10"
                    }`}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>
          )}
        </header>

        {/* Toggleable Promo Strip */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 flex justify-center">
          {promoVisible ? (
            <div className="inline-flex flex-wrap items-center justify-center gap-2.5 bg-white/15 backdrop-blur-md border border-white/25 text-white rounded-full px-4 py-1.5 text-[13px]">
              <span className="bg-white text-[#1B66D1] font-bold px-2.5 py-0.5 rounded-full text-[11px] uppercase">
                20% Off
              </span>
              <span className="font-medium">Your First Pick Up &amp; Delivery Order</span>
              <a href="#book" className="font-bold underline underline-offset-2 hover:text-[#E8F1FC]">
                Claim
              </a>
              <button
                type="button"
                onClick={() => setPromoVisible(false)}
                aria-label="Hide promotional banner"
                className="text-white/80 hover:text-white ml-1 text-[12px]"
              >
                ✕
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPromoVisible(true)}
              className="bg-white/15 border border-white/25 text-white rounded-full px-4 py-1.5 text-[12px] font-semibold hover:bg-white/25"
            >
              Show Offer (20% Off)
            </button>
          )}
        </div>

        {/* Aligned Hero Container */}
        <section id="main" className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 flex flex-col items-center text-center">
          <div className="font-jakarta text-[11px] font-semibold tracking-[0.2em] uppercase text-white/90 mb-3">
            ( SHOP 13, W 2 · RUSSIA CLUSTER, INTERNATIONAL CITY )
          </div>

          <h1
            className="font-jakarta font-extrabold text-white leading-[1.1] tracking-[-0.025em] max-w-2xl mx-auto mb-3.5 text-center"
            style={{ fontSize: "clamp(1.85rem, 3.8vw, 3.1rem)" }}
          >
            Dry Cleaning &amp; Laundry Experts
          </h1>

          <p className="font-jakarta text-white/90 text-[15px] sm:text-base max-w-xl mx-auto leading-relaxed mb-7 text-center">
            24-hour doorstep pickup and delivery across International City and nearby Dubai communities. Open daily 9:30 AM to 11:00 PM.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto mb-10 sm:mb-12">
            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glass px-7 flex items-center justify-center gap-2 font-jakarta text-[15px] font-semibold w-full sm:w-auto"
            >
              <WAIcon />
              WhatsApp Us
            </a>
            <a
              href="#book"
              className="btn-white px-7 flex items-center justify-center gap-2 font-jakarta text-[15px] font-bold shadow-lg w-full sm:w-auto"
            >
              Schedule Pickup →
            </a>
          </div>

          {/* Aligned 3-Column Trust Card + Flanking Pills */}
          <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="hidden lg:flex lg:col-span-3 flex-col gap-3.5 items-end">
              {[
                { icon: "⊛", label: "Wash & Fold" },
                { icon: "◈", label: "Dry Cleaning" },
                { icon: "◎", label: "Steam Pressing" },
              ].map((b) => (
                <div
                  key={b.label}
                  className="bg-white/95 rounded-full px-4 py-2.5 shadow-md flex items-center gap-2.5 text-[#0F172A] font-jakarta text-[13px] font-semibold"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E8F1FC] text-[#1B66D1] flex items-center justify-center text-sm">
                    {b.icon}
                  </span>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>

            <div className="lg:col-span-6 w-full">
              <div className="bg-white rounded-2xl shadow-2xl border border-white p-6 sm:p-7 text-center">
                <p className="font-jakarta text-[#0F172A]/85 text-[15px] sm:text-base leading-relaxed mb-5">
                  "{featuredTestimonial.quote}"
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4 border-t border-[#0F172A]/08">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#E8F1FC] text-[#1B66D1] font-bold flex items-center justify-center text-xs shrink-0">
                      {featuredTestimonial.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div className="text-left">
                      <div className="font-jakarta font-bold text-[#0F172A] text-[14px]">
                        {featuredTestimonial.name}
                      </div>
                      <div className="font-jakarta text-[#0F172A]/60 text-[12px]">
                        {featuredTestimonial.role}
                      </div>
                    </div>
                  </div>
                  <span className="text-[#1B66D1] font-bold text-sm shrink-0">★★★★★</span>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex lg:col-span-3 flex-col gap-3.5 items-start">
              {[
                { icon: "⏱", label: "24h Turnaround" },
                { icon: "✓", label: "Care-Label Check" },
                { icon: "☼", label: "9:30 AM – 11 PM" },
              ].map((b) => (
                <div
                  key={b.label}
                  className="bg-white/95 rounded-full px-4 py-2.5 shadow-md flex items-center gap-2.5 text-[#0F172A] font-jakarta text-[13px] font-semibold"
                >
                  <span className="w-7 h-7 rounded-full bg-[#E8F1FC] text-[#1B66D1] flex items-center justify-center text-sm">
                    {b.icon}
                  </span>
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ════════════════════════════════════════
          ABOUT / HOTLINE (WashLab Structure)
      ════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 bg-white overflow-hidden">
        <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-10 h-px bg-[#1B66D1]" />
            <span className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-[#0F172A]/55">
              Who We Are
            </span>
          </div>

          <div className="grid lg:grid-cols-3 gap-10 items-start">
            <div className="lg:col-span-1">
              <h2
                className="font-jakarta font-extrabold text-[#0F172A] leading-tight mb-5"
                style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.7rem)" }}
              >
                Finest Dry Cleaning<br />&amp; Laundry Services
              </h2>
              <p className="font-jakarta text-[#0F172A]/75 leading-relaxed text-base mb-4">
                The company's primary aim is to provide modern laundry and dry cleaning services tailored to customers' needs—flexible, cost-effective, and consistent.
              </p>
              <p className="font-jakarta text-[#0F172A]/65 text-[15px] leading-relaxed">
                Serving International City and surrounding Dubai households 7 days a week from Shop 13, W 2, Russia Cluster.
              </p>
            </div>

            <div className="flex justify-center">
              <div className="relative">
                <div className="w-56 h-72 rounded-3xl overflow-hidden shadow-xl border border-[#0F172A]/10">
                  <img
                    src="https://images.unsplash.com/photo-1760722974657-f64bce2f9cc5?w=450&h=580&fit=crop&auto=format"
                    alt="Pristine clean linens"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-4 bg-[#0B2252] text-white rounded-2xl px-5 py-3.5 shadow-xl">
                  <div className="font-jakarta text-2xl font-extrabold text-[#7CC0FA] leading-none tabular-nums">24h</div>
                  <div className="font-jakarta text-[10px] tracking-[0.2em] uppercase text-white/75 mt-1">Return</div>
                </div>
              </div>
            </div>

            <div>
              <div className="bg-[#0B2252] rounded-3xl p-8 text-white shadow-xl">
                <div className="font-jakarta text-[11px] font-bold text-[#7CC0FA] tracking-[0.25em] uppercase mb-3">
                  Direct Hotline
                </div>
                <a
                  href={TEL}
                  className="font-jakarta font-extrabold text-white hover:text-[#7CC0FA] transition-colors leading-none block mb-1.5 tabular-nums"
                  style={{ fontSize: "clamp(1.5rem, 2.8vw, 1.9rem)" }}
                >
                  {PHONE_DISPLAY}
                </a>
                <p className="font-jakarta text-white/70 text-[13px] tracking-wide mb-7 tabular-nums">
                  {HOURS_LABEL} · Doorstep pickup
                </p>
                <div className="h-px bg-white/15 mb-7" />
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wa w-full flex items-center justify-center gap-2.5 font-jakarta text-[14px] font-bold"
                >
                  <WAIcon />
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>

          {/* 3 feature pillars */}
          <div className="grid md:grid-cols-3 gap-5 mt-16">
            {[
              {
                n: "01",
                title: "Care-Label Inspection",
                body: "Every item is checked against its care label, tagged to your order, and inspected before it is returned.",
              },
              {
                n: "02",
                title: "24-Hour Turnaround",
                body: "Most orders are cleaned and delivered back within 24 hours; delicate or heavy items confirmed at pickup.",
              },
              {
                n: "03",
                title: "7 Days A Week",
                body: "Open Sunday to Saturday from 9:30 AM to 11:00 PM across Russia Cluster and International City.",
              },
            ].map(({ n, title, body }) => (
              <div
                key={n}
                className="border border-[#0F172A]/10 bg-[#F3F6FA]/60 rounded-2xl p-7 hover:border-[#1B66D1]/40 transition-colors"
              >
                <div className="font-jakarta text-3xl font-extrabold text-[#1B66D1] mb-4 leading-none tabular-nums">{n}</div>
                <h3 className="font-jakarta text-[#0F172A] font-bold text-lg mb-2">{title}</h3>
                <p className="font-jakarta text-[#0F172A]/70 text-[15px] leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BOOKING & ORDER TRACKING (WashLab Flow)
      ════════════════════════════════════════ */}
      <BookingSection />
      <TrackingSection />
      <BundleOffersCarousel />

      {/* ════════════════════════════════════════
          WHY CHOOSE US (WashLab Dark Block)
      ════════════════════════════════════════ */}
      <section id="why" className="relative py-16 sm:py-24 bg-[#0B2252] text-white overflow-hidden">
        <div aria-hidden="true" className="dc-pattern-dark pointer-events-none select-none absolute inset-0 z-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-10 h-px bg-[#7CC0FA]" />
            <span className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-white/60">
              Our Promise
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <h2
                className="font-jakarta font-extrabold text-white leading-tight mb-6"
                style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)" }}
              >
                Why Households<br />
                Across Dubai<br />
                <span className="text-[#7CC0FA]">Choose DoctorCloth</span>
              </h2>
              <p className="font-jakarta text-white/80 leading-relaxed mb-8 max-w-[480px] text-base">
                Free up time for what really matters. We collect your items, clean them professionally, and deliver them back at your chosen time slot.
              </p>

              <div className="space-y-4 mb-10">
                {[
                  { title: "We Collect Your Items", body: "Schedule a pickup online or on WhatsApp and choose a convenient date and time slot." },
                  { title: "Care-Label & Tagging", body: "Every garment is checked against its care label and tagged to your order." },
                  { title: "You Choose the Time Slot", body: "Flexible pickup and delivery windows from 9:30 AM to 11:00 PM." },
                  { title: "24-Hour Delivery", body: "Most orders cleaned, pressed, inspected, and returned within 24 hours." },
                ].map(({ title, body }) => (
                  <div key={title} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-[#1B66D1] flex-shrink-0 flex items-center justify-center mt-0.5 text-white">
                      <CheckIcon />
                    </div>
                    <div>
                      <div className="font-jakarta font-bold text-white text-base mb-0.5">{title}</div>
                      <div className="font-jakarta text-white/75 text-[14px] leading-relaxed">{body}</div>
                    </div>
                  </div>
                ))}
              </div>

              <a
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa inline-flex items-center justify-center gap-2.5 px-8 font-jakarta text-[14px] font-bold shadow-xl"
              >
                <WAIcon />
                Book via WhatsApp
              </a>
            </div>

            <div className="flex justify-center lg:justify-end py-6">
              <div
                onMouseEnter={() => setPromisePaused(true)}
                onMouseLeave={() => setPromisePaused(false)}
                className="relative w-72 sm:w-80"
              >
                {/* Main Auto-Cycling Card */}
                <div className="float-a relative rounded-3xl overflow-hidden shadow-2xl border border-white/15 h-[360px] sm:h-[400px] bg-[#071A42]">
                  {PROMISE_SLIDES.map((slide, i) => (
                    <img
                      key={slide.caption}
                      src={slide.src}
                      alt={slide.caption}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                        i === promiseIdx ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Top-Left Mini-Card */}
                <div className="float-b absolute -top-6 -left-4 sm:-left-10 w-24 h-32 sm:w-32 sm:h-40 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0B2252] bg-[#071A42] z-10">
                  {PROMISE_SLIDES.map((slide, i) => (
                    <img
                      key={`tl-${slide.caption}`}
                      src={slide.src}
                      alt={slide.caption}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                        i === (promiseIdx + 1) % PROMISE_SLIDES.length ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Top-Right Mini-Card */}
                <div className="float-c absolute -top-6 -right-3 sm:-right-8 w-24 h-28 sm:w-28 sm:h-36 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0B2252] bg-[#071A42] z-10">
                  {PROMISE_SLIDES.map((slide, i) => (
                    <img
                      key={`tr-${slide.caption}`}
                      src={slide.src}
                      alt={slide.caption}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                        i === (promiseIdx + 2) % PROMISE_SLIDES.length ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Middle-Right Mini-Card */}
                <div className="float-a absolute top-1/2 -translate-y-1/2 -right-4 sm:-right-12 w-20 h-24 sm:w-28 sm:h-32 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0B2252] bg-[#071A42] z-10">
                  {PROMISE_SLIDES.map((slide, i) => (
                    <img
                      key={`mr-${slide.caption}`}
                      src={slide.src}
                      alt={slide.caption}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                        i === (promiseIdx + 3) % PROMISE_SLIDES.length ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Bottom-Left Mini-Card */}
                <div className="float-b absolute -bottom-5 -left-4 sm:-left-10 w-24 h-28 sm:w-32 sm:h-36 rounded-2xl overflow-hidden shadow-xl border-4 border-[#0B2252] bg-[#071A42] z-10">
                  {PROMISE_SLIDES.map((slide, i) => (
                    <img
                      key={`bl-${slide.caption}`}
                      src={slide.src}
                      alt={slide.caption}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                        i === (promiseIdx + 4) % PROMISE_SLIDES.length ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Bottom-Right Floating 5★ Badge */}
                <div className="float-c absolute -bottom-5 right-0 sm:-right-6 bg-[#1B66D1] text-white rounded-2xl px-5 py-3.5 shadow-2xl z-20">
                  <div className="font-jakarta text-2xl font-extrabold leading-none">5★</div>
                  <div className="font-jakarta text-[11px] font-semibold tracking-wider uppercase opacity-90 mt-1">Rated Service</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          SERVICES GRID (WashLab Structure)
      ════════════════════════════════════════ */}
      <section id="services" className="relative py-16 sm:py-24 bg-[#F3F6FA] overflow-hidden">
        <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-10 h-px bg-[#1B66D1]" />
            <span className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-[#0F172A]/55">
              Full Offering
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <h2
              className="font-jakarta font-extrabold text-[#0F172A] leading-tight"
              style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.8rem)" }}
            >
              Everything Your<br />Wardrobe Needs
            </h2>
            <p className="font-jakarta text-[#0F172A]/70 text-base leading-relaxed max-w-[380px] lg:text-right">
              Wash &amp; fold, dry cleaning, steam pressing, curtains, carpets, delicate garments, and clothing repairs—7 days a week.
            </p>
          </div>

          {/* Smooth Moving Emirati & Everyday Garment Showcase */}
          <div className="mb-12 -mx-4 sm:mx-0 overflow-x-auto lg:overflow-hidden">
            <div className="wardrobe-marquee gap-4 px-4 sm:px-0">
              {[...WARDROBE_GALLERY, ...WARDROBE_GALLERY].map(({ label, src }, idx) => (
                <div
                  key={`${label}-${idx}`}
                  className="relative w-44 sm:w-56 aspect-[4/5] shrink-0 rounded-2xl overflow-hidden shadow-md border border-[#0F172A]/10 bg-white"
                >
                  <img src={src} alt={label} className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B2252]/90 via-[#0B2252]/30 to-transparent p-4 pt-10">
                    <span className="font-jakarta font-bold text-base text-white">{label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICES.map(({ icon, title, desc, rateUnit, turnaround }) => (
              <div
                key={title}
                className="bg-white border border-[#0F172A]/10 hover:border-[#1B66D1] rounded-2xl p-6 flex flex-col justify-between transition-colors shadow-sm"
              >
                <div>
                  <div className="text-[#1B66D1] text-xl mb-4">{icon}</div>
                  <h3 className="font-jakarta text-[#0F172A] font-bold text-base mb-2">{title}</h3>
                  <p className="font-jakarta text-[#0F172A]/70 text-[14px] leading-relaxed">{desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#0F172A]/08 flex items-center justify-between font-jakarta text-[12px] font-bold text-[#1B66D1] tabular-nums">
                  <span>{rateUnit}</span>
                  <span>{turnaround}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          ADVANCED CARE SPLIT (WashLab Structure)
      ════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-px bg-[#1B66D1]" />
                <span className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-[#0F172A]/55">
                  Specialty Care
                </span>
              </div>
              <h2
                className="font-jakarta font-extrabold text-[#0F172A] leading-tight mb-5"
                style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.8rem)" }}
              >
                Advanced Care for<br />
                Everyday &amp; <span className="text-[#1B66D1]">Delicate Wear</span>
              </h2>
              <p className="font-jakarta text-[#0F172A]/70 leading-relaxed mb-8 text-base">
                From daily workwear to formal suits, kanduras, abayas, and household textiles, every order follows strict inspection and finishing standards.
              </p>

              <div className="space-y-0 divide-y divide-[#0F172A]/10">
                {[
                  { label: "Care-Label Verification", detail: "Each item checked against manufacturer care instructions before wash" },
                  { label: "Delicate Silk & Wool Handling", detail: "Gentle cycle isolation and pH-balanced cleaning chemistry" },
                  { label: "Steam Pressing on Hangers", detail: "Crisp collar and crease finishing for shirts, kanduras, and abayas" },
                  { label: "Clothing Repairs & Alterations", detail: "Hemming, zip replacement, button stitching, and seam fixes" },
                ].map(({ label, detail }) => (
                  <div key={label} className="flex gap-4 items-start py-4">
                    <div className="w-5 h-5 rounded-full bg-[#E8F1FC] flex-shrink-0 flex items-center justify-center mt-0.5">
                      <div className="w-2 h-2 rounded-full bg-[#1B66D1]" />
                    </div>
                    <div>
                      <div className="font-jakarta font-bold text-[#0F172A] text-[15px] mb-0.5">{label}</div>
                      <div className="font-jakarta text-[#0F172A]/65 text-[14px]">{detail}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <a href={WA} target="_blank" rel="noopener noreferrer" className="btn-brand inline-flex items-center justify-center gap-2.5 px-7 font-jakarta text-[14px] font-bold">
                  Book a Specialist Pickup
                </a>
              </div>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                <div className="w-64 h-[340px] sm:w-72 sm:h-[420px] rounded-3xl overflow-hidden shadow-2xl border border-[#0F172A]/10">
                  <img
                    src="https://images.unsplash.com/photo-1666934209606-a955a12edd63?w=580&h=880&fit=crop&auto=format"
                    alt="Precision garment care"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute top-6 -left-4 sm:-left-8 bg-white rounded-2xl p-4 shadow-xl border border-[#0F172A]/08">
                  <div className="font-jakarta text-lg font-bold text-[#1B66D1] leading-none">★★★★★</div>
                  <div className="font-jakarta text-[11px] font-semibold text-[#0F172A]/65 mt-1">Artisan Finishing</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          PRICING (WashLab 3-Card Tiered Layout)
      ════════════════════════════════════════ */}
      <section id="pricing" className="relative py-16 sm:py-24 bg-[#F8FAFC] overflow-hidden">
        <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
        <div className="max-w-6xl mx-auto px-4 sm:px-8 relative z-10">
          {/* Minimal Centered Header */}
          <div className="text-center mb-12 sm:mb-14">
            <h2
              className="font-jakarta font-extrabold text-[#0F172A] leading-[1.12] tracking-tight mb-3"
              style={{ fontSize: "clamp(2rem, 3.8vw, 3rem)" }}
            >
              Simple · Honest · Fair
            </h2>
            <p className="font-jakarta text-[15px] text-[#0F172A]/60 font-medium max-w-md mx-auto">
              Transparent Dubai Laundry Care · Per KG &amp; Per Piece · 9:30 AM – 11:00 PM
            </p>
          </div>

          {/* 3-Column Minimal Blue Glassmorphism Cards */}
          <div className="grid md:grid-cols-3 gap-6 items-stretch">
            {[
              {
                price: "AED 3.50*",
                unit: "from / piece",
                plan: "Everyday Wash & Press",
                badge: "",
                featured: false,
                features: [
                  "Steam Press from AED 2.00*",
                  "Wash + Press from AED 3.50*",
                  "Folded or set on hangers",
                  "24-hour turnaround",
                  "Doorstep pickup & return",
                ],
              },
              {
                price: "AED 4.00*",
                unit: "from / piece",
                plan: "Traditional & Formal",
                badge: "24–48h",
                featured: true,
                features: [
                  "Kandura (4 / 6 / 10 AED)",
                  "Abaya Normal* (4 / 10 / 15 AED)",
                  "Suit (10 / 15 / 20 AED)",
                  "Steam pressed on hangers",
                  "WhatsApp rate confirmation",
                ],
              },
              {
                price: "AED 12*",
                unit: "from / m²",
                plan: "Home, Shoes & Delicates",
                badge: "",
                featured: false,
                features: [
                  "Curtain / Carpet from AED 12 / m²*",
                  "Blankets AED 10 / 15 / 20 / 25*",
                  "Shoes starting AED 15.00*",
                  "Sofa Cover* & Bed Sheet*",
                  "Doorstep pickup & return",
                ],
              },
            ].map(({ price, unit, plan, badge, featured, features }) => (
              <div
                key={plan}
                className={`group rounded-3xl overflow-hidden flex flex-col backdrop-blur-xl transition-all duration-300 ease-out ${
                  featured
                    ? "bg-gradient-to-b from-[#1B66D1] via-[#124CA3] to-[#0B2252] text-white border border-[#38BDF8]/40 shadow-[0_20px_50px_-15px_rgba(27,102,209,0.45)] hover:-translate-y-2.5 hover:shadow-[0_30px_65px_-12px_rgba(27,102,209,0.6)]"
                    : "bg-white/80 text-[#0F172A] border border-[#1B66D1]/15 shadow-sm hover:-translate-y-2 hover:bg-gradient-to-b hover:from-[#1B66D1] hover:via-[#124CA3] hover:to-[#0B2252] hover:text-white hover:border-[#1B66D1] hover:shadow-[0_24px_55px_-15px_rgba(27,102,209,0.4)]"
                }`}
              >
                {/* Top Highlight Strip on Featured Card */}
                {featured && (
                  <div className="bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#38BDF8] py-2 text-center font-jakarta text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#06112B]">
                    Most Popular
                  </div>
                )}

                <div className="p-7 sm:p-8 flex flex-col flex-1">
                  {/* Plan Title Row */}
                  <div
                    className={`flex items-center justify-between gap-2 pb-4 mb-5 border-b transition-colors ${
                      featured
                        ? "border-white/15"
                        : "border-[#0F172A]/10 group-hover:border-white/15"
                    }`}
                  >
                    <h3
                      className={`font-jakarta font-bold text-lg leading-snug transition-colors ${
                        featured ? "text-white" : "text-[#0F172A] group-hover:text-white"
                      }`}
                    >
                      {plan}
                    </h3>
                    {badge && (
                      <span className="font-jakarta text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#0B2252] shrink-0 tabular-nums">
                        {badge}
                      </span>
                    )}
                  </div>

                  {/* Single-Line Price Row */}
                  <div className="flex items-baseline gap-2.5 mb-6">
                    <span
                      className={`font-jakarta font-extrabold leading-none tracking-tight tabular-nums whitespace-nowrap transition-colors ${
                        featured ? "text-white" : "text-[#0B2252] group-hover:text-white"
                      }`}
                      style={{ fontSize: "clamp(1.95rem, 3vw, 2.45rem)" }}
                    >
                      {price}
                    </span>
                    <span
                      className={`font-jakarta text-[13px] font-medium whitespace-nowrap transition-colors ${
                        featured ? "text-white/70" : "text-[#0F172A]/50 group-hover:text-white/70"
                      }`}
                    >
                      {unit}
                    </span>
                  </div>

                  {/* CTA Button */}
                  <a
                    href={WA}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-jakarta font-bold text-[14px] text-center py-3.5 min-h-[48px] rounded-2xl flex items-center justify-center transition-all duration-200 mb-6 ${
                      featured
                        ? "bg-white text-[#0B2252] hover:bg-[#E8F1FC] shadow-md"
                        : "bg-[#F3F7FD] text-[#1B66D1] border border-[#1B66D1]/20 group-hover:bg-white group-hover:text-[#0B2252] group-hover:border-white"
                    }`}
                  >
                    Book This Plan
                  </a>

                  {/* Checklist */}
                  <ul className="flex flex-col gap-3 flex-1">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <span
                          className={`font-bold text-sm leading-snug shrink-0 transition-colors ${
                            featured ? "text-[#7CC0FA]" : "text-[#1B66D1] group-hover:text-[#7CC0FA]"
                          }`}
                        >
                          ✓
                        </span>
                        <span
                          className={`font-jakarta text-[14px] leading-snug transition-colors ${
                            featured ? "text-white/90" : "text-[#0F172A]/75 group-hover:text-white/90"
                          }`}
                        >
                          {f}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <p className="font-jakarta text-[12px] text-[#0F172A]/50 text-center mt-8 max-w-xl mx-auto leading-relaxed">
            {ESTIMATED_PRICE_DISCLAIMER}
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════
          TESTIMONIALS (WashLab Structure)
      ════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 bg-white overflow-hidden">
        <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />
        <div className="max-w-6xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-10 h-px bg-[#1B66D1]" />
            <span className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-[#0F172A]/55">
              Testimonials
            </span>
            <div className="w-10 h-px bg-[#1B66D1]" />
          </div>
          <h2
            className="font-jakarta font-extrabold text-[#0F172A] leading-tight mb-3 text-center"
            style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.8rem)" }}
          >
            What Our Customers Say
          </h2>
          <p className="font-jakarta text-[#0F172A]/70 text-base max-w-md mx-auto text-center mb-12">
            Real feedback from International City and Dubai households who trust DoctorCloth every week.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="border border-[#0F172A]/10 bg-[#F3F6FA]/50 rounded-2xl p-6 flex flex-col justify-between"
              >
                <p className="font-jakarta text-[#0F172A]/85 text-base leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#0F172A]/08">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E8F1FC] flex items-center justify-center font-jakarta font-bold text-[#1B66D1] text-sm shrink-0">
                      {t.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div>
                      <div className="font-jakarta font-bold text-[#0F172A] text-[15px] leading-tight">{t.name}</div>
                      <div className="font-jakarta text-[#0F172A]/60 text-[13px] leading-tight">{t.role}</div>
                    </div>
                  </div>
                  <span className="font-jakarta text-[#1B66D1] text-sm font-bold shrink-0">{"★".repeat(t.rating)}</span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={submitTestimonial} className="max-w-xl mx-auto border border-[#0F172A]/10 bg-[#F3F6FA]/60 rounded-2xl p-6">
            <p className="font-jakarta text-[12px] font-bold tracking-[0.18em] uppercase text-[#0F172A]/70 mb-4 text-center">
              Share Your Experience
            </p>
            <div className="flex items-center justify-center gap-1.5 mb-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setTRating(n)}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  className={`text-2xl leading-none w-12 h-12 flex items-center justify-center ${
                    n <= tRating ? "text-[#1B66D1]" : "text-[#0F172A]/20"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea
              value={tQuote}
              onChange={(e) => setTQuote(e.target.value)}
              placeholder="Tell us about your experience..."
              rows={3}
              className="w-full font-jakarta text-base px-4 py-3 rounded-xl border border-[#0F172A]/15 bg-white text-[#0F172A] placeholder:text-[#0F172A]/45 focus:outline-none focus:border-[#1B66D1] mb-3 resize-none"
            />
            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              <input
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Your name"
                className="w-full font-jakarta text-base px-4 py-3 min-h-[48px] rounded-xl border border-[#0F172A]/15 bg-white text-[#0F172A] placeholder:text-[#0F172A]/45 focus:outline-none focus:border-[#1B66D1]"
              />
              <input
                value={tRole}
                onChange={(e) => setTRole(e.target.value)}
                placeholder="Area (optional)"
                className="w-full font-jakarta text-base px-4 py-3 min-h-[48px] rounded-xl border border-[#0F172A]/15 bg-white text-[#0F172A] placeholder:text-[#0F172A]/45 focus:outline-none focus:border-[#1B66D1]"
              />
            </div>
            <button type="submit" className="btn-brand w-full font-jakarta text-[15px] font-bold">
              Submit Review
            </button>
          </form>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CTA BANNER (WashLab Structure)
      ════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#1B66D1] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-3 gap-12 items-center">
            <div className="lg:col-span-1">
              <div className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-white/75 mb-4">
                Ready when you are
              </div>
              <h2
                className="font-jakarta font-extrabold text-white leading-tight mb-5"
                style={{ fontSize: "clamp(1.9rem, 3.5vw, 2.75rem)" }}
              >
                Call for a<br />Quick Pickup
              </h2>
              <p className="font-jakarta text-white/85 leading-relaxed text-base mb-7">
                Doorstep pickup and delivery across International City &amp; nearby Dubai. Open seven days a week from 9:30 AM to 11:00 PM.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wa flex items-center justify-center gap-2.5 px-6 font-jakarta text-[14px] font-bold shadow-lg"
                >
                  <WAIcon />
                  WhatsApp Pickup
                </a>
                <a
                  href={TEL}
                  className="btn-glass flex items-center justify-center gap-2 px-6 font-jakarta text-[14px] font-bold"
                >
                  <PhoneIcon />
                  Call Now
                </a>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="relative">
                <div className="w-52 h-64 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/25">
                  <img
                    src="https://images.unsplash.com/photo-1631015108968-ba3b87f89005?w=420&h=520&fit=crop&auto=format"
                    alt="Clean fresh laundry"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-[#0B2252] flex items-center justify-center shadow-xl">
                  <span className="text-[#7CC0FA] font-bold text-base">★</span>
                </div>
              </div>
            </div>

            <div className="text-left lg:text-right">
              <div className="font-jakarta text-[11px] font-bold tracking-[0.25em] uppercase text-white/70 mb-3">
                Direct line
              </div>
              <a
                href={TEL}
                className="font-jakarta font-extrabold text-white hover:text-[#E8F1FC] transition-colors block leading-none mb-3 tabular-nums"
                style={{ fontSize: "clamp(1.8rem, 3.8vw, 2.8rem)" }}
              >
                {PHONE_DISPLAY}
              </a>
              <div className="font-jakarta text-[13px] text-white/80 mb-1">
                Calling &amp; WhatsApp hotline
              </div>
              <div className="font-jakarta text-[13px] text-white/70 mb-6 tabular-nums">
                {HOURS_LABEL}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-start lg:justify-end">
                <a href={TEL} className="btn-white px-6 flex items-center justify-center font-jakarta font-bold text-[14px]">
                  Call
                </a>
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glass px-6 flex items-center justify-center font-jakarta font-bold text-[14px]"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DynamicRouteMap />

      {/* ════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════ */}
      <footer className="relative overflow-hidden bg-[#0B2252] text-white">
        <ChristmasFooterFrost />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-10">
          <div className="grid md:grid-cols-3 gap-10 mb-10 items-start">
            <div>
              <div className="mb-4">
                <img src={logo} alt="DoctorCloth" className="h-12 w-auto object-contain" />
              </div>
              <p className="font-jakarta text-white/75 text-[15px] leading-relaxed mb-4">
                Dry Cleaning &amp; Laundry Experts in International City, Dubai.
              </p>
              <div className="flex items-start gap-2.5 text-[14px] text-white/85 mb-2.5">
                <span className="mt-1 shrink-0 text-[#7CC0FA]">
                  <PinIcon />
                </span>
                <span>{ADDRESS_LINE}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[14px] text-white/85 tabular-nums">
                <span className="text-[#7CC0FA] shrink-0">
                  <ClockIcon />
                </span>
                <span>{HOURS_LABEL}</span>
              </div>
            </div>

            <div>
              <div className="font-jakarta text-[11px] font-bold uppercase tracking-[0.2em] text-white/50 mb-3">
                Services
              </div>
              <ul className="space-y-2">
                {SERVICES.slice(0, 6).map((s) => (
                  <li key={s.title}>
                    <a href="#book" className="font-jakarta text-[14px] text-white/80 hover:text-[#7CC0FA] transition-colors">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-jakarta text-[11px] font-bold uppercase tracking-[0.2em] text-white/50 mb-3">
                Direct Contact
              </div>
              <div className="space-y-2.5">
                <a href={TEL} className="flex items-center gap-2 font-jakarta text-[14px] font-bold text-white hover:text-[#7CC0FA] tabular-nums">
                  <PhoneIcon />
                  {PHONE_DISPLAY}
                </a>
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-jakarta text-[14px] font-bold text-white hover:text-[#7CC0FA] tabular-nums"
                >
                  <WAIcon />
                  WhatsApp Us
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row justify-between items-center gap-3 text-[13px] text-white/65">
            <span>© 2026 DoctorCloth. All rights reserved.</span>
            <span>{DOMAIN} · Shop 13, W 2, Russia Cluster</span>
          </div>
        </div>
      </footer>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "DryCleaningOrLaundry",
            name: "DoctorCloth",
            url: `https://${DOMAIN}`,
            description:
              "Dry cleaning, wash & fold, steam pressing, curtains, carpets, delicate care & clothing repairs in International City, Dubai.",
            address: {
              "@type": "PostalAddress",
              streetAddress: "Shop 13, W 2, Russia Cluster, International City",
              addressLocality: "Dubai",
              addressCountry: "AE",
            },
            telephone: "+971501902039",
            openingHours: "Mo-Su 09:30-23:00",
          }),
        }}
      />

      <ChatBot />
    </div>
  );
}
