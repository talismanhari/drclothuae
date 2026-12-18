import { useEffect, useRef, useState } from "react";
import { BUNDLE_OFFERS } from "@/data/bundleOffers";

function circularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export default function BundleOffersCarousel() {
  const total = BUNDLE_OFFERS.length;
  const [active, setActive] = useState(Math.floor(total / 2));
  const prevActiveRef = useRef(active);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    prevActiveRef.current = active;
  }, [active]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % total);
    }, 3400);
    return () => clearInterval(timer);
  }, [paused, reducedMotion, total]);

  const goPrev = () => setActive((prev) => (prev - 1 + total) % total);
  const goNext = () => setActive((prev) => (prev + 1) % total);

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    setPaused(true);
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    if (touchStartX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      if (Math.abs(dx) > 36) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
    touchStartX.current = null;
    setPaused(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  }

  const currentOffer = BUNDLE_OFFERS[active];
  const prevActive = prevActiveRef.current;

  return (
    <section
      aria-label="Featured Bundle Offers"
      className="relative py-16 sm:py-24 bg-[#F8FAFC] overflow-x-clip"
    >
      <div aria-hidden="true" className="dc-pattern-light pointer-events-none select-none absolute inset-0 z-0" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 relative z-10">
        {/* Centered Header */}
        <div className="text-center mb-10 sm:mb-12">
          <h2
            className="font-jakarta font-extrabold text-[#0F172A] tracking-tight leading-tight mb-2.5"
            style={{ fontSize: "clamp(1.75rem, 3.4vw, 2.6rem)" }}
          >
            Featured <span className="text-[#1B66D1]">Bundle Offers</span>
          </h2>
          <p className="font-jakarta text-base text-[#0F172A]/65 max-w-lg mx-auto">
            Save more with DoctorCloth seasonal &amp; household care bundles
          </p>
        </div>

        {/* Coverflow Deck + Desktop Arrows */}
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous bundle offer"
            className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#0F172A]/12 text-[#0F172A] hover:border-[#1B66D1] hover:text-[#1B66D1] shadow-sm transition-colors z-30 shrink-0 mr-4"
          >
            ←
          </button>

          <div
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{ touchAction: "pan-y", contain: "layout paint" }}
            className="relative w-full max-w-[780px] h-[320px] sm:h-[360px] flex items-center justify-center focus:outline-none select-none"
          >
            {BUNDLE_OFFERS.map((offer, idx) => {
              const offset = circularOffset(idx, active, total);
              const prevOffset = circularOffset(idx, prevActive, total);
              const wrapped = Math.abs(offset - prevOffset) > 2;
              const abs = Math.abs(offset);

              const isCenter = offset === 0;
              const translateX = offset * 56;
              const scale = abs === 0 ? 1 : abs === 1 ? 0.86 : 0.74;
              const zIndex = 30 - abs * 10;
              const opacity = abs === 0 ? 1 : abs === 1 ? 0.92 : 0.72;

              return (
                <div
                  key={offer.id}
                  onClick={() => {
                    if (!isCenter) {
                      setActive(idx);
                    } else if (offer.external) {
                      window.open(offer.ctaHref, "_blank", "noopener,noreferrer");
                    } else {
                      document.querySelector(offer.ctaHref)?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
                  role="button"
                  tabIndex={isCenter ? 0 : -1}
                  aria-label={`${offer.title} — ${offer.priceOrBadge}`}
                  style={{
                    transform: `translate3d(${translateX}%, 0, 0) scale(${scale})`,
                    zIndex,
                    opacity,
                    backfaceVisibility: "hidden",
                    willChange: "transform, opacity",
                    transition:
                      reducedMotion || wrapped
                        ? "none"
                        : "transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease",
                  }}
                  className={`absolute w-[220px] sm:w-[250px] h-[295px] sm:h-[335px] rounded-[22px] overflow-hidden cursor-pointer bg-[#0B2252] border-2 ${
                    abs === 2 ? "hidden sm:block" : ""
                  } ${
                    isCenter
                      ? "border-white/90 shadow-[0_24px_60px_-15px_rgba(11,34,82,0.38)]"
                      : "border-transparent shadow-lg"
                  }`}
                >
                  <img
                    src={offer.image}
                    alt={offer.title}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    className="w-full h-full object-cover"
                  />

                  {/* Top Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="inline-block font-jakarta text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#0B2252]/90 text-white border border-white/15 tabular-nums">
                      {offer.priceOrBadge}
                    </span>
                  </div>

                  {/* Bottom Scrim & Label */}
                  <div className="absolute inset-x-0 bottom-0 p-4 pt-12 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-left">
                    <div className="font-jakarta font-bold text-base text-white leading-snug">
                      {offer.title}
                    </div>
                    <div className="font-jakarta text-[12px] text-white/80 mt-0.5">
                      {isCenter ? "Click to claim offer" : offer.shortLabel}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next bundle offer"
            className="hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#0F172A]/12 text-[#0F172A] hover:border-[#1B66D1] hover:text-[#1B66D1] shadow-sm transition-colors z-30 shrink-0 ml-4"
          >
            →
          </button>
        </div>

        {/* Fixed-Height Active Caption + CTAs + Dot/Pill Pagination */}
        <div className="mt-6 text-center max-w-md mx-auto">
          <div className="h-[5.2rem] sm:h-[3.8rem] flex items-center justify-center mb-4">
            <p className="font-jakarta text-base text-[#0F172A]/75 leading-relaxed">
              {currentOffer.description}
            </p>
          </div>

          <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5">
            {currentOffer.external && (
              <a
                href={currentOffer.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#1B66D1] hover:bg-[#124CA3] text-white font-jakarta text-[14px] font-bold px-6 py-2.5 min-h-[44px] shadow-sm transition-colors"
              >
                {currentOffer.ctaText}
              </a>
            )}
            <a
              href="#book"
              className={`inline-flex items-center justify-center rounded-full font-jakarta text-[14px] font-bold px-6 py-2.5 min-h-[44px] transition-colors ${
                currentOffer.external
                  ? "bg-white border border-[#0F172A]/15 text-[#0F172A] hover:border-[#1B66D1] hover:text-[#1B66D1]"
                  : "bg-[#1B66D1] hover:bg-[#124CA3] text-white shadow-sm"
              }`}
            >
              Order with us →
            </a>
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous offer"
              className="md:hidden w-11 h-11 rounded-full bg-white border border-[#0F172A]/12 text-[#0F172A] flex items-center justify-center shadow-sm"
            >
              ←
            </button>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Bundle offer slides">
              {BUNDLE_OFFERS.map((offer, idx) => {
                const isActive = idx === active;
                return (
                  <button
                    key={offer.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View ${offer.title}`}
                    onClick={() => setActive(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      isActive ? "w-6 bg-[#1B66D1]" : "w-2 bg-[#0F172A]/20 hover:bg-[#1B66D1]/50"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next offer"
              className="md:hidden w-11 h-11 rounded-full bg-white border border-[#0F172A]/12 text-[#0F172A] flex items-center justify-center shadow-sm"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
