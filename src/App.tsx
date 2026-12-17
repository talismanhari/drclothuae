import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  WA,
  TEL,
  PHONE_DISPLAY,
  ADDRESS_LINE,
  HOURS_LABEL,
  MAPS_URL,
  MAPS_EMBED_URL,
  DOMAIN,
} from "@/lib/contact";
import { SERVICES, PRICE_LIST, FAQS, type PriceItem } from "@/lib/services";
import { getStoredTestimonials, addTestimonial, type Testimonial } from "@/lib/testimonials";
import BookingSection from "@/components/BookingSection";
import TrackingSection from "@/components/TrackingSection";
import ChatBot from "@/components/ChatBot";
import logo from "@/assets/logo.jpeg";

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

const AraDivider = () => (
  <div className="flex items-center justify-center gap-4 py-2">
    <div className="h-px flex-1 max-w-16 bg-[#1B365D]/12" />
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[#0B6CB5]/50">
      <path
        d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.25"
      />
    </svg>
    <div className="h-px flex-1 max-w-16 bg-[#1B365D]/12" />
  </div>
);

function useScrollReveal() {
  useEffect(() => {
    const targets = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );
    targets.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

const staggerStyle = (i: number, base = 0) => ({
  transitionDelay: `${base + i * 70}ms`,
});

const PRICE_CATEGORIES: ("All" | PriceItem["category"])[] = [
  "All",
  "Wash & Fold",
  "Dry Cleaning & Steam",
  "Home & Delicate",
];

export default function App() {
  useScrollReveal();
  const navRef = useRef<HTMLElement>(null);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(SEED_TESTIMONIALS);
  const [tName, setTName] = useState("");
  const [tRole, setTRole] = useState("");
  const [tQuote, setTQuote] = useState("");
  const [tRating, setTRating] = useState(5);
  const [menuOpen, setMenuOpen] = useState(false);
  const [promoVisible, setPromoVisible] = useState(true);
  const [priceCategory, setPriceCategory] = useState<"All" | PriceItem["category"]>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setTestimonials([...getStoredTestimonials(), ...SEED_TESTIMONIALS]);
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

  useEffect(() => {
    const onScroll = () => {
      navRef.current?.classList.toggle("scrolled", window.scrollY > 48);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredPrices =
    priceCategory === "All" ? PRICE_LIST : PRICE_LIST.filter((p) => p.category === priceCategory);

  const navLinks: [string, string][] = [
    ["Book Pickup", "#book"],
    ["Track", "#track"],
    ["Services", "#services"],
    ["Pricing", "#pricing"],
    ["FAQ", "#faq"],
    ["Contact", "#contact"],
  ];

  return (
    <div className="min-h-screen bg-[#F6FAFE] overflow-x-hidden">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* ════════════════════════════════════════
          NAV
      ════════════════════════════════════════ */}
      <header ref={navRef} className="nav-glass fixed inset-x-0 top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
          <a href="#" aria-label="DoctorCloth home" className="flex items-center gap-2.5 py-2">
            <img src={logo} alt="DoctorCloth" className="h-9 sm:h-10 w-auto rounded-lg object-contain shrink-0" />
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="font-jakarta text-[11px] font-medium tracking-[0.2em] uppercase text-[#1B365D]/65 hover:text-[#0B6CB5] transition-colors duration-200"
              >
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={TEL}
              className="btn-primary flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full font-jakarta text-[12px] font-semibold tracking-wide"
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
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-full border border-[#1B365D]/15 text-[#1B365D]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {menuOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden border-t border-[#1B365D]/10 bg-[#F6FAFE]/95 backdrop-blur-xl px-6 py-4 flex flex-col gap-1">
            {navLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="font-jakarta text-[12px] font-medium tracking-[0.2em] uppercase text-[#1B365D]/75 py-3 border-b border-[#1B365D]/08 last:border-0"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* ════════════════════════════════════════
          TOGGLEABLE PROMO BANNER
      ════════════════════════════════════════ */}
      <div className="pt-16">
        {promoVisible ? (
          <div className="bg-gradient-to-r from-[#1B365D] via-[#0B6CB5] to-[#1B365D] text-white px-4 py-2.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex items-center gap-2.5 mx-auto sm:mx-0">
                <span className="bg-[#5CC2F2] text-[#0F223D] font-jakarta text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full">
                  Offer
                </span>
                <p className="font-jakarta text-[12.5px] sm:text-[13px] font-medium">
                  20% Off Your First Pick Up &amp; Delivery Order
                </p>
              </div>
              <div className="flex items-center gap-3 mx-auto sm:mx-0">
                <a
                  href="#book"
                  className="font-jakarta text-[11px] font-semibold uppercase tracking-wider bg-white text-[#1B365D] px-3.5 py-1 rounded-full hover:bg-[#EBF5FC] transition-colors"
                >
                  Claim Offer
                </a>
                <button
                  type="button"
                  onClick={() => setPromoVisible(false)}
                  aria-label="Hide promotional banner"
                  className="font-jakarta text-[11px] text-white/75 hover:text-white underline underline-offset-2"
                >
                  Hide
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setPromoVisible(true)}
              className="font-jakarta text-[11px] font-semibold text-[#0B6CB5] bg-[#EBF5FC] border border-[#0B6CB5]/20 px-3 py-1 rounded-full hover:bg-[#5CC2F2]/20 transition-colors"
            >
              Show Current Offer (20% Off)
            </button>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section id="main" className="relative lg:min-h-[calc(100vh-5rem)] flex flex-col justify-center overflow-hidden">
        <div className="geo-pattern absolute inset-0 opacity-40 pointer-events-none" />

        <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none select-none flex justify-center">
          <span className="wm" style={{ fontSize: "clamp(4.5rem, 16vw, 16rem)" }}>
            DOCTORCLOTH
          </span>
        </div>

        <div className="float-a absolute top-16 right-[8%] w-3 h-3 rounded-full bg-[#5CC2F2] opacity-80 hidden lg:block" />
        <div className="float-b absolute top-32 right-[12%] w-1.5 h-1.5 rounded-full bg-[#0B6CB5] opacity-60 hidden lg:block" />
        <div className="float-c absolute bottom-28 left-[6%] w-2 h-2 rounded-full bg-[#1B365D] opacity-30 hidden lg:block" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 grid lg:grid-cols-2 gap-6 lg:gap-16 items-center pt-10 pb-14 lg:py-20">
          {/* Left: Copy */}
          <div className="relative z-10 min-w-0">
            <div className="hero-line-1 flex items-center gap-3 mb-5 lg:mb-8">
              <div className="w-10 h-px bg-[#0B6CB5]" />
              <span className="font-jakarta text-[11px] font-medium tracking-[0.28em] uppercase text-[#1B365D]/60">
                Russia Cluster · International City, Dubai
              </span>
            </div>

            <h1
              className="hero-line-2 font-cinzel text-[#1B365D] leading-[1.06] mb-5 lg:mb-7"
              style={{ fontSize: "clamp(1.9rem, 6.5vw, 4.7rem)" }}
            >
              Dry Cleaning<br />
              &amp; Laundry<br />
              <span className="text-[#0B6CB5]">Experts.</span>
            </h1>

            <p
              className="hero-line-3 font-jakarta text-[#1B365D]/65 leading-[1.75] mb-7 lg:mb-9 w-full max-w-[450px]"
              style={{ fontSize: "clamp(0.95rem, 1.5vw, 1.05rem)" }}
            >
              24-hour doorstep pickup and delivery across International City and nearby Dubai communities. Wash &amp; fold, dry cleaning, steam pressing, curtains, carpets, and clothing repairs.
            </p>

            <div className="hero-cta flex flex-wrap gap-3">
              <a
                href="#book"
                className="btn-primary flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide shadow-lg shadow-[#1B365D]/15"
              >
                Schedule Pickup
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </a>
              <a
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide shadow-lg shadow-green-900/10"
              >
                <WAIcon />
                WhatsApp
              </a>
              <a
                href={TEL}
                className="btn-outline flex items-center justify-center gap-2 px-5 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
              >
                <PhoneIcon />
                {PHONE_DISPLAY}
              </a>
            </div>

            <div className="hero-cta flex items-center gap-2 mt-6">
              <div className="w-2 h-2 rounded-full bg-[#5CC2F2] animate-pulse" />
              <span className="font-jakarta text-[12px] text-[#1B365D]/55 tracking-wide">
                Open 7 Days · 9:30 AM to 11:00 PM
              </span>
            </div>
          </div>

          {/* Right: Drum trio */}
          <div className="hero-img pointer-events-none absolute inset-y-0 right-0 w-[78%] lg:pointer-events-auto lg:relative lg:inset-auto lg:w-auto min-w-0 flex items-center justify-center h-full lg:h-[500px]">
            <div className="relative w-full h-full opacity-[0.14] lg:opacity-100">
              <div className="drum absolute shadow-2xl shadow-[#1B365D]/20 float-a w-[200px] h-[200px] sm:w-[260px] sm:h-[260px] lg:w-[280px] lg:h-[280px] top-[8%] lg:top-0 left-0 right-0 mx-auto">
                <img
                  src="https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=560&h=560&fit=crop&auto=format"
                  alt="Washing machine drum"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="drum absolute shadow-xl shadow-[#1B365D]/15 float-b w-[120px] h-[120px] sm:w-[150px] sm:h-[150px] lg:w-[170px] lg:h-[170px] bottom-[14%] lg:bottom-[10%] left-0">
                <img
                  src="https://images.unsplash.com/photo-1604335398980-ededcadcc37d?w=340&h=340&fit=crop&auto=format"
                  alt="Front load laundry machine"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="drum absolute shadow-lg shadow-[#1B365D]/10 float-c w-[96px] h-[96px] sm:w-[120px] sm:h-[120px] lg:w-[136px] lg:h-[136px] bottom-[24%] lg:bottom-[18%] right-0 lg:right-[4%]">
                <img
                  src="https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?w=272&h=272&fit=crop&auto=format"
                  alt="Garment care machines"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="float-b absolute hidden lg:flex top-[2%] right-[2%] bg-[#0B6CB5] text-white rounded-full w-[82px] h-[82px] flex-col items-center justify-center shadow-lg shadow-[#0B6CB5]/30 z-10">
                <span className="font-cinzel font-bold text-lg leading-none">24h</span>
                <span className="font-jakarta text-[8px] font-semibold tracking-wider uppercase text-center leading-tight mt-0.5 opacity-90">
                  Standard<br />Return
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Stat strip */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 pb-12">
          <div className="grid grid-cols-3 gap-0 border border-[#1B365D]/10 bg-white/70 rounded-2xl overflow-hidden">
            {[
              { val: "24h", label: "Standard Turnaround" },
              { val: "9:30–23:00", label: "Open Daily" },
              { val: "7 Days", label: "Pickup & Delivery" },
            ].map(({ val, label }, i) => (
              <div key={label} className={`py-5 px-2 sm:py-6 sm:px-8 text-center ${i !== 2 ? "border-r border-[#1B365D]/10" : ""}`}>
                <div className="font-cinzel text-base sm:text-2xl font-bold text-[#1B365D] mb-1 whitespace-nowrap">{val}</div>
                <div className="font-jakarta text-[9px] sm:text-[11px] text-[#1B365D]/50 tracking-wider sm:tracking-widest uppercase leading-snug">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          ABOUT / HOTLINE
      ════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 lg:py-32 bg-white overflow-hidden">
        <div className="absolute -top-2 left-0 pointer-events-none select-none overflow-hidden">
          <span className="wm" style={{ fontSize: "clamp(4rem, 14vw, 14rem)" }}>
            ABOUT US
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="reveal flex items-center gap-4 mb-14">
            <div className="w-10 h-px bg-[#0B6CB5]" />
            <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
              Who We Are
            </span>
          </div>

          <div className="grid lg:grid-cols-3 gap-12 items-start">
            <div className="lg:col-span-1 reveal-left">
              <h2 className="font-cinzel text-[#1B365D] font-bold leading-tight mb-6" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
                Finest Dry Cleaning<br />&amp; Laundry Care
              </h2>
              <p className="font-jakarta text-[#1B365D]/65 leading-[1.8] text-[0.93rem]">
                DoctorCloth provides modern, cost-effective laundry and dry cleaning tailored to your schedule—maintaining careful garment inspection from collection to return.
              </p>
              <AraDivider />
              <p className="font-jakarta text-[#1B365D]/55 text-[0.88rem] leading-[1.7] mt-4">
                Serving International City and surrounding Dubai neighbourhoods seven days a week from Shop 13, W 2, Russia Cluster.
              </p>
            </div>

            <div className="reveal flex justify-center">
              <div className="relative">
                <div className="w-56 h-72 rounded-3xl overflow-hidden shadow-2xl shadow-[#1B365D]/15 float-a">
                  <img
                    src="https://images.unsplash.com/photo-1760722974657-f64bce2f9cc5?w=450&h=580&fit=crop&auto=format"
                    alt="Clean folded linens"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-3 -right-3 sm:-bottom-5 sm:-right-5 bg-[#1B365D] text-white rounded-2xl px-4 py-3 sm:px-5 sm:py-4 shadow-xl">
                  <div className="font-cinzel text-2xl font-bold text-[#5CC2F2] leading-none">24h</div>
                  <div className="font-jakarta text-[10px] tracking-[0.2em] uppercase text-white/70 mt-1">Delivery</div>
                </div>
              </div>
            </div>

            <div className="reveal-right">
              <div className="bg-[#1B365D] rounded-3xl p-8 geo-pattern-sky relative overflow-hidden">
                <div className="relative z-10">
                  <div className="font-jakarta text-[11px] font-medium text-[#5CC2F2] tracking-[0.3em] uppercase mb-4">
                    Direct Line
                  </div>
                  <a
                    href={TEL}
                    className="font-cinzel font-bold text-white hover:text-[#5CC2F2] transition-colors leading-none block mb-1"
                    style={{ fontSize: "clamp(1.5rem, 2.8vw, 1.9rem)" }}
                  >
                    {PHONE_DISPLAY}
                  </a>
                  <p className="font-jakarta text-white/55 text-[12px] tracking-wide mb-8">
                    {HOURS_LABEL} · Doorstep collection
                  </p>
                  <div className="h-px bg-white/10 mb-8" />
                  <a
                    href={WA}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-wa w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-jakarta text-[13px] font-semibold tracking-wide"
                  >
                    <WAIcon />
                    WhatsApp Pickup
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Pillars */}
          <div className="grid md:grid-cols-3 gap-5 mt-16">
            {[
              {
                n: "01",
                title: "Care-Label Inspection",
                body: "Every item is checked against its care label, tagged to your order, and inspected before return.",
              },
              {
                n: "02",
                title: "Flexible Time Slots",
                body: "Choose a pickup and return window between 9:30 AM and 11:00 PM, Sunday to Saturday.",
              },
              {
                n: "03",
                title: "24-Hour Standard Turnaround",
                body: "Everyday wash & fold and steam pressing delivered back within 24 hours; heavy or delicate care confirmed upfront.",
              },
            ].map(({ n, title, body }, i) => (
              <div
                key={n}
                className="reveal border border-[#1B365D]/10 rounded-2xl p-8 group hover:border-[#0B6CB5]/35 transition-colors bg-[#F6FAFE]/50"
                style={staggerStyle(i)}
              >
                <div className="font-cinzel text-4xl font-bold text-[#1B365D]/10 group-hover:text-[#0B6CB5]/25 transition-colors mb-5 leading-none">
                  {n}
                </div>
                <h3 className="font-cinzel text-[#1B365D] font-semibold text-[0.92rem] leading-snug mb-3">{title}</h3>
                <p className="font-jakarta text-[#1B365D]/55 text-[0.85rem] leading-[1.75]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <BookingSection />
      <TrackingSection />

      {/* ════════════════════════════════════════
          HOW IT WORKS / WHY US
      ════════════════════════════════════════ */}
      <section id="why" className="relative py-16 sm:py-24 lg:py-32 bg-[#1B365D] overflow-hidden">
        <div className="geo-pattern-sky absolute inset-0 opacity-20 pointer-events-none" />

        <div className="absolute bottom-0 right-0 overflow-hidden pointer-events-none select-none">
          <span className="wm" style={{ fontSize: "clamp(4rem, 12vw, 12rem)", color: "#FFFFFF", opacity: 0.04 }}>
            HOW IT WORKS
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="reveal flex items-center gap-4 mb-12">
            <div className="w-10 h-px bg-[#5CC2F2]" />
            <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-white/45">
              Delivery Process
            </span>
          </div>

          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="reveal-left">
              <h2 className="font-cinzel font-bold text-white leading-[1.08] mb-6" style={{ fontSize: "clamp(2rem, 4vw, 3.3rem)" }}>
                How DoctorCloth<br />
                Delivery <span className="text-[#5CC2F2]">Works</span>
              </h2>
              <p className="font-jakarta text-white/65 leading-[1.8] mb-10 max-w-[480px] text-[0.95rem]">
                Simple four-step doorstep care designed to free up your week without compromising garment quality.
              </p>

              <div className="space-y-5 mb-10">
                {[
                  { title: "1. We Collect Your Items", body: "Schedule online or via WhatsApp and our driver collects from your flat or villa." },
                  { title: "2. Care-Label & Stain Check", body: "Items are tagged to your order and treated using fabric-appropriate cleaning chemistry." },
                  { title: "3. You Choose the Time Slot", body: "Pick any convenient return slot between 9:30 AM and 11:00 PM." },
                  { title: "4. Delivered Fresh Within 24h", body: "Neatly folded or pressed on hangers, inspected and delivered back to your door." },
                ].map(({ title, body }, i) => (
                  <div key={title} className="reveal flex gap-4 items-start" style={staggerStyle(i, 80)}>
                    <div className="w-6 h-6 rounded-full bg-[#5CC2F2] text-[#0F223D] flex-shrink-0 flex items-center justify-center mt-0.5 shadow-md">
                      <CheckIcon />
                    </div>
                    <div>
                      <div className="font-jakarta font-semibold text-white text-[0.9rem] mb-0.5">{title}</div>
                      <div className="font-jakarta text-white/55 text-[0.83rem] leading-[1.65]">{body}</div>
                    </div>
                  </div>
                ))}
              </div>

              <a
                href={WA}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-jakarta text-[13px] font-semibold tracking-wide shadow-xl"
              >
                <WAIcon />
                Book via WhatsApp
              </a>
            </div>

            <div className="reveal-right flex justify-center lg:justify-end">
              <div className="relative w-72">
                <div className="rounded-3xl overflow-hidden shadow-2xl shadow-black/30 float-a" style={{ height: 390 }}>
                  <img
                    src="https://images.unsplash.com/photo-1561053720-76cd73ff22c3?w=580&h=800&fit=crop&auto=format"
                    alt="Pressed garments on rack"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -top-6 -left-4 w-24 h-32 sm:-top-8 sm:-left-12 sm:w-36 sm:h-44 rounded-2xl overflow-hidden shadow-xl shadow-black/20 float-b border-4 border-[#1B365D]">
                  <img
                    src="https://images.unsplash.com/photo-1635274605638-d44babc08a4f?w=280&h=350&fit=crop&auto=format"
                    alt="Folded laundry"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 right-0 sm:-bottom-6 sm:-right-6 bg-[#0B6CB5] text-white rounded-2xl px-4 py-3 sm:px-6 sm:py-5 shadow-2xl">
                  <div className="font-cinzel text-2xl sm:text-3xl font-bold leading-none">7 Days</div>
                  <div className="font-jakarta text-[11px] tracking-wider uppercase opacity-85 mt-1">9:30 AM – 11 PM</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          SERVICES GRID
      ════════════════════════════════════════ */}
      <section id="services" className="relative py-16 sm:py-24 lg:py-32 bg-[#F6FAFE] overflow-hidden">
        <div className="absolute top-8 left-0 pointer-events-none select-none overflow-hidden">
          <span className="wm" style={{ fontSize: "clamp(4rem, 14vw, 14rem)" }}>
            SERVICES
          </span>
        </div>

        <div className="max-w-7xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="reveal flex items-center gap-4 mb-6">
            <div className="w-10 h-px bg-[#0B6CB5]" />
            <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
              Full Offering
            </span>
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
            <h2 className="reveal font-cinzel text-[#1B365D] font-bold leading-tight" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
              Complete Garment<br />&amp; Home Textile Care
            </h2>
            <p className="reveal font-jakarta text-[#1B365D]/60 text-[0.9rem] leading-[1.75] max-w-[380px] lg:text-right">
              Wash &amp; fold, dry cleaning, steam pressing, curtains, carpets, delicate garments, and clothing repairs—all with doorstep pickup.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SERVICES.map(({ icon, title, desc, rateUnit, turnaround }, i) => (
              <div
                key={title}
                className="service-card reveal bg-white border border-[#1B365D]/10 rounded-2xl p-6 flex flex-col justify-between"
                style={staggerStyle(i, 0)}
              >
                <div>
                  <div className="sc-icon text-[#0B6CB5] text-xl mb-4 transition-colors">{icon}</div>
                  <h3 className="sc-title font-cinzel text-[#1B365D] font-semibold text-[0.9rem] mb-2 leading-snug transition-colors">
                    {title}
                  </h3>
                  <p className="sc-desc font-jakarta text-[#1B365D]/55 text-[0.8rem] leading-[1.7] transition-colors">
                    {desc}
                  </p>
                </div>
                <div className="sc-meta font-jakarta text-[11px] font-semibold text-[#0B6CB5] mt-4 pt-3 border-t border-[#1B365D]/08 transition-colors">
                  {rateUnit} · {turnaround}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          GARMENT PRICE LIST
      ════════════════════════════════════════ */}
      <section id="pricing" className="relative py-16 sm:py-24 lg:py-32 bg-white overflow-hidden">
        <div className="max-w-5xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="text-center mb-12">
            <div className="reveal flex items-center justify-center gap-4 mb-6">
              <div className="w-10 h-px bg-[#0B6CB5]" />
              <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
                Garment Rate Card
              </span>
              <div className="w-10 h-px bg-[#0B6CB5]" />
            </div>
            <h2 className="reveal font-cinzel text-[#1B365D] font-bold leading-tight mb-4" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
              Per-Piece &amp; Per-KG Rates
            </h2>
            <p className="reveal font-jakarta text-[#1B365D]/60 text-[0.93rem] leading-[1.75] max-w-lg mx-auto">
              Clear turnaround times across wash &amp; fold, dry cleaning, steam pressing, curtains, carpets, and delicates. Exact AED quotes are confirmed upfront on WhatsApp before pickup.
            </p>
          </div>

          {/* Category filter */}
          <div className="reveal flex flex-wrap items-center justify-center gap-2 mb-8">
            {PRICE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPriceCategory(cat)}
                className={`font-jakarta text-[12px] font-semibold px-4 py-2 rounded-full border transition-colors ${
                  priceCategory === cat
                    ? "bg-[#1B365D] border-[#1B365D] text-white"
                    : "bg-[#F6FAFE] border-[#1B365D]/12 text-[#1B365D]/70 hover:border-[#0B6CB5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Price table */}
          <div className="reveal border border-[#1B365D]/10 rounded-3xl overflow-hidden bg-[#F6FAFE]/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EBF5FC] border-b border-[#1B365D]/10">
                    <th className="font-jakarta text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B365D]/70 py-4 px-5">
                      Garment / Service
                    </th>
                    <th className="font-jakarta text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B365D]/70 py-4 px-5">
                      Billing Unit
                    </th>
                    <th className="font-jakarta text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B365D]/70 py-4 px-5">
                      Turnaround
                    </th>
                    <th className="font-jakarta text-[11px] font-semibold tracking-[0.18em] uppercase text-[#1B365D]/70 py-4 px-5 text-right">
                      Rate (AED)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1B365D]/08">
                  {filteredPrices.map((row) => (
                    <tr key={row.item} className="bg-white hover:bg-[#F6FAFE] transition-colors">
                      <td className="font-jakarta font-semibold text-[#1B365D] text-[0.9rem] py-4 px-5">{row.item}</td>
                      <td className="font-jakarta text-[#1B365D]/60 text-[0.85rem] py-4 px-5">{row.unit}</td>
                      <td className="font-jakarta text-[#1B365D]/60 text-[0.85rem] py-4 px-5">{row.turnaround}</td>
                      <td className="py-4 px-5 text-right">
                        <a
                          href={WA}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center font-jakarta text-[12px] font-semibold text-[#0B6CB5] hover:underline"
                        >
                          {row.priceLabel}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="reveal text-center mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide"
            >
              <WAIcon />
              Get Exact Quote on WhatsApp
            </a>
            <span className="font-jakarta text-[12px] text-[#1B365D]/50">
              20% Off First Pickup &amp; Delivery Order
            </span>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════════════ */}
      <section className="relative py-16 sm:py-24 lg:py-32 bg-[#F6FAFE] overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 relative z-10">
          <div className="reveal flex items-center justify-center gap-4 mb-6">
            <div className="w-10 h-px bg-[#0B6CB5]" />
            <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
              Testimonials
            </span>
            <div className="w-10 h-px bg-[#0B6CB5]" />
          </div>
          <h2 className="reveal font-cinzel text-[#1B365D] font-bold leading-tight mb-4 text-center" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
            What Our Customers Say
          </h2>
          <p className="reveal font-jakarta text-[#1B365D]/55 text-[0.93rem] leading-[1.75] max-w-md mx-auto text-center mb-12">
            Feedback from International City and Dubai households who rely on DoctorCloth.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
            {testimonials.map((t, i) => (
              <div
                key={t.id}
                className="reveal bg-white border border-[#1B365D]/10 rounded-2xl p-6 flex flex-col justify-between"
                style={staggerStyle(i, 0)}
              >
                <p className="font-jakarta text-[#1B365D]/70 text-[0.88rem] leading-[1.75] mb-6">"{t.quote}"</p>
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#1B365D]/08">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#EBF5FC] flex items-center justify-center font-cinzel font-bold text-[#1B365D] text-[0.8rem] shrink-0">
                      {t.name
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")}
                    </div>
                    <div>
                      <div className="font-jakarta font-semibold text-[#1B365D] text-[0.85rem] leading-tight">{t.name}</div>
                      <div className="font-jakarta text-[#1B365D]/50 text-[0.75rem] leading-tight">{t.role}</div>
                    </div>
                  </div>
                  <span className="font-jakarta text-[#0B6CB5] text-[0.8rem] font-semibold shrink-0">{"★".repeat(t.rating)}</span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={submitTestimonial} className="reveal max-w-xl mx-auto bg-white border border-[#1B365D]/10 rounded-2xl p-6">
            <p className="font-jakarta text-[11px] font-semibold tracking-[0.2em] uppercase text-[#1B365D]/65 mb-4 text-center">
              Share Your Experience
            </p>
            <div className="flex items-center justify-center gap-1.5 mb-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setTRating(n)}
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  className={`text-2xl leading-none w-11 h-11 flex items-center justify-center transition-colors ${
                    n <= tRating ? "text-[#0B6CB5]" : "text-[#1B365D]/15"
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
              className="w-full font-jakarta text-[0.9rem] px-4 py-3 rounded-xl border border-[#1B365D]/15 bg-[#F6FAFE]/40 text-[#1B365D] placeholder:text-[#1B365D]/35 focus:outline-none focus:border-[#0B6CB5] transition-colors mb-3 resize-none"
            />
            <div className="grid sm:grid-cols-2 gap-3 mb-4">
              <input
                value={tName}
                onChange={(e) => setTName(e.target.value)}
                placeholder="Your name"
                className="w-full font-jakarta text-[0.9rem] px-4 py-3 rounded-xl border border-[#1B365D]/15 bg-[#F6FAFE]/40 text-[#1B365D] placeholder:text-[#1B365D]/35 focus:outline-none focus:border-[#0B6CB5] transition-colors"
              />
              <input
                value={tRole}
                onChange={(e) => setTRole(e.target.value)}
                placeholder="Cluster / Area (optional)"
                className="w-full font-jakarta text-[0.9rem] px-4 py-3 rounded-xl border border-[#1B365D]/15 bg-[#F6FAFE]/40 text-[#1B365D] placeholder:text-[#1B365D]/35 focus:outline-none focus:border-[#0B6CB5] transition-colors"
              />
            </div>
            <button type="submit" className="btn-primary w-full py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide">
              Submit Review
            </button>
          </form>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FAQ
      ════════════════════════════════════════ */}
      <section id="faq" className="relative py-16 sm:py-24 lg:py-32 bg-white overflow-hidden">
        <div className="max-w-3xl mx-auto px-6 lg:px-10">
          <div className="reveal flex items-center justify-center gap-4 mb-6">
            <div className="w-10 h-px bg-[#0B6CB5]" />
            <span className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-[#1B365D]/50">
              FAQ
            </span>
            <div className="w-10 h-px bg-[#0B6CB5]" />
          </div>
          <h2 className="reveal font-cinzel text-[#1B365D] font-bold leading-tight mb-4 text-center" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
            Popular Questions
          </h2>
          <p className="reveal font-jakarta text-[#1B365D]/55 text-[0.93rem] leading-[1.75] max-w-md mx-auto text-center mb-10">
            Service details, pickup coverage, garment care rules, and timings.
          </p>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="reveal border border-[#1B365D]/10 rounded-2xl overflow-hidden bg-[#F6FAFE]/40">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-6 py-4 text-left font-jakarta font-semibold text-[#1B365D] text-[0.95rem] hover:bg-[#EBF5FC]/60 transition-colors"
                  >
                    <span>{item.q}</span>
                    <span className="text-[#0B6CB5] text-lg shrink-0">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 font-jakarta text-[#1B365D]/65 text-[0.88rem] leading-[1.7]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          INTERACTIVE MAP & DIRECT CONTACT
      ════════════════════════════════════════ */}
      <section id="contact" className="relative overflow-hidden bg-[#0B6CB5] text-white">
        <div className="geo-pattern-sky absolute inset-0 opacity-25 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 py-16 sm:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="reveal-left">
              <div className="font-jakarta text-[11px] font-medium tracking-[0.3em] uppercase text-white/75 mb-4">
                Visit or Call Us
              </div>
              <h2 className="font-cinzel font-bold text-white leading-[1.08] mb-5" style={{ fontSize: "clamp(2rem, 3.5vw, 2.8rem)" }}>
                Shop 13, W 2<br />Russia Cluster
              </h2>
              <p className="font-jakarta text-white/85 leading-[1.8] text-[0.95rem] mb-6 max-w-md">
                {ADDRESS_LINE}. Open 7 days a week from 9:30 AM to 11:00 PM.
              </p>

              <div className="flex flex-wrap gap-3 mb-6">
                <a
                  href={WA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wa flex items-center gap-2.5 px-6 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide shadow-lg"
                >
                  <WAIcon />
                  WhatsApp · {PHONE_DISPLAY}
                </a>
                <a
                  href={TEL}
                  className="flex items-center gap-2 bg-white text-[#1B365D] px-6 py-3.5 rounded-full font-jakarta text-[13px] font-semibold tracking-wide hover:bg-[#EBF5FC] transition-colors"
                >
                  <PhoneIcon />
                  Call {PHONE_DISPLAY}
                </a>
              </div>

              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-jakarta text-[12.5px] font-semibold text-white/90 hover:text-white underline underline-offset-4"
              >
                <PinIcon />
                Open exact pin in Google Maps →
              </a>
            </div>

            <div className="reveal-right">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 bg-white h-[320px] sm:h-[360px]">
                <iframe
                  title="DoctorCloth Location — Shop 13, W 2, Russia Cluster, International City, Dubai"
                  src={MAPS_EMBED_URL}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════ */}
      <footer className="bg-[#0F223D] text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-10">
          <div className="grid md:grid-cols-4 gap-10 mb-14">
            <div className="md:col-span-1">
              <img src={logo} alt="DoctorCloth" className="h-12 w-auto rounded-lg mb-5 bg-white p-1" />
              <p className="font-jakarta text-white/55 text-[0.82rem] leading-[1.75]">
                DoctorCloth — Dry Cleaning &amp; Laundry Experts in International City, Dubai.
              </p>
            </div>

            <div>
              <div className="font-jakarta text-[10px] font-semibold tracking-[0.25em] uppercase text-white/35 mb-5">
                Services
              </div>
              <ul className="space-y-2.5">
                {SERVICES.map((s) => (
                  <li key={s.title}>
                    <a
                      href="#book"
                      className="font-jakarta text-[0.83rem] text-white/60 hover:text-[#5CC2F2] transition-colors"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-jakarta text-[10px] font-semibold tracking-[0.25em] uppercase text-white/35 mb-5">
                Contact
              </div>
              <ul className="space-y-3.5">
                <li>
                  <a href={TEL} className="flex items-center gap-3 font-jakarta text-[0.83rem] text-white/65 hover:text-[#5CC2F2] transition-colors">
                    <PhoneIcon />
                    {PHONE_DISPLAY}
                  </a>
                </li>
                <li>
                  <a
                    href={WA}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 font-jakarta text-[0.83rem] text-white/65 hover:text-[#5CC2F2] transition-colors"
                  >
                    <WAIcon />
                    WhatsApp {PHONE_DISPLAY}
                  </a>
                </li>
                <li className="font-jakarta text-[0.82rem] text-white/45">{DOMAIN}</li>
              </ul>
            </div>

            <div>
              <div className="font-jakarta text-[10px] font-semibold tracking-[0.25em] uppercase text-white/35 mb-5">
                Location &amp; Hours
              </div>
              <div className="flex items-start gap-3 mb-5">
                <span className="mt-0.5 flex-shrink-0 text-white/50">
                  <PinIcon />
                </span>
                <p className="font-jakarta text-[0.83rem] text-white/60 leading-[1.7]">{ADDRESS_LINE}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-white/50">
                  <ClockIcon />
                </span>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#5CC2F2] animate-pulse" />
                    <span className="font-jakarta text-[0.83rem] text-white/80 font-medium">Open 7 Days</span>
                  </div>
                  <div className="font-jakarta text-[0.78rem] text-white/45">{HOURS_LABEL}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="h-px bg-white/10 mb-8" />

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="font-jakarta text-[0.78rem] text-white/40">
              © 2026 DoctorCloth. All rights reserved.
            </div>
            <div className="font-jakarta text-[0.78rem] text-white/30 tracking-wide">
              {DOMAIN} · International City, Dubai
            </div>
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
