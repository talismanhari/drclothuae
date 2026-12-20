import { useEffect, useState } from "react";

export type CollaboratorPartner = {
  id: string;
  name: string;
  locations: string;
  logoSrc?: string;
  logoScale?: number;
  logoOffsetY?: number;
};

const DEFAULT_PARTNERS: CollaboratorPartner[] = [
  {
    id: "aster-clinic",
    name: "Aster Clinic",
    locations: "Liwan • Dubailand • Silicon Oasis • Pavilion Mall, International City",
    logoSrc: "/partners/aster-clinic.jpeg",
    logoScale: 1.06,
    logoOffsetY: 0,
  },
  {
    id: "aster-pharmacy",
    name: "Aster Pharmacy",
    locations: "Pavilion Mall, International City",
    logoSrc: "/partners/aster-pharmacy.webp",
    logoScale: 1.48,
    logoOffsetY: 0,
  },
  {
    id: "aster-opticals",
    name: "Aster Opticals",
    locations: "Pavilion Mall, International City",
    logoSrc: "/partners/aster-opticals.jpeg",
    logoScale: 1.42,
    logoOffsetY: 0,
  },
  {
    id: "choithrams-accommodation",
    name: "Choithrams Accommodation",
    locations: "Warsan 4",
  },
];

const MOTION_DURATION_MS = 800;
const MOTION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const UNIFIED_TRANSITION = `transform ${MOTION_DURATION_MS}ms ${MOTION_EASING}, opacity ${MOTION_DURATION_MS}ms ${MOTION_EASING}`;

type CollaboratorCardProps = {
  partners?: CollaboratorPartner[];
  intervalMs?: number;
};

export default function CollaboratorCard({
  partners = DEFAULT_PARTNERS,
  intervalMs = 3000,
}: CollaboratorCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const total = partners.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || total <= 1) return;
    let rafId = 0;
    const timer = setInterval(() => {
      rafId = requestAnimationFrame(() => {
        setActiveIndex((prev) => (prev + 1) % total);
      });
    }, intervalMs);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, total, intervalMs]);

  return (
    <div className="w-full max-w-[560px] mx-auto text-center overflow-x-clip pointer-events-none select-none cursor-default">
      {/* Top Label */}
      <div className="mb-2.5">
        <span className="inline-block font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase px-3.5 py-1 rounded-full bg-[#0B2252]/80 text-white border border-white/20 shadow-sm">
          OUR TRUSTED CUSTOMERS
        </span>
      </div>

      {/* Fixed-Height 4-Item Horizontal Depth Stage (CLS = 0, Zero Tilt) */}
      <div
        style={{ contain: "layout" }}
        className="relative h-[222px] sm:h-[244px] w-full flex items-center justify-center overflow-visible [--card-x:34%] sm:[--card-x:56%]"
      >
        {partners.map((partner, idx) => {
          let offset = (idx - activeIndex + total) % total;
          if (offset === total - 1) offset = -1;

          const isCenter = offset === 0;
          const isOffstage = offset > 1;
          const scale = isCenter ? 1 : isOffstage ? 0.75 : 0.79;
          const opacity = isOffstage ? 0 : isCenter ? 1 : 0.62;
          const zIndex = isOffstage ? 0 : isCenter ? 30 : 10;
          const translateExpr = isOffstage
            ? "0px"
            : `calc(${offset} * var(--card-x))`;

          return (
            <div
              key={partner.id}
              aria-hidden={!isCenter}
              style={{
                transform: `translateZ(0) translate3d(${translateExpr}, 0, 0) scale3d(${scale}, ${scale}, 1)`,
                opacity,
                zIndex,
                isolation: "isolate",
                maskImage: "radial-gradient(white, black)",
                WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                willChange: "transform, opacity",
                transition: reducedMotion ? "none" : UNIFIED_TRANSITION,
              }}
              className={`absolute w-[min(58vw,244px)] h-[214px] sm:w-[280px] sm:h-[236px] rounded-[24px] sm:rounded-[28px] bg-white border border-white/90 overflow-hidden ${
                isCenter
                  ? "shadow-[0_20px_50px_rgba(15,23,42,0.16)]"
                  : "shadow-md"
              }`}
            >
              {/* Tight, Balanced 2-Zone Flex Column */}
              <div className="flex flex-col w-full h-full">
                {/* Centered Logo Stage */}
                <div className="flex-1 min-h-0 min-w-0 w-full flex items-center justify-center px-5 py-3 overflow-hidden bg-white">
                  {partner.logoSrc ? (
                    <img
                      src={partner.logoSrc}
                      alt={partner.name}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      style={{
                        filter: "brightness(1.06) contrast(1.08)",
                        transform: `translateY(${partner.logoOffsetY ?? 0}px) scale(${partner.logoScale ?? 1})`,
                      }}
                      className="max-w-[82%] max-h-[82%] w-auto h-auto object-contain mix-blend-multiply select-none pointer-events-none"
                    />
                  ) : (
                    /* Optically Matched Typographic Lockup for Choithrams Accommodation */
                    <div className="flex flex-col items-center justify-center gap-1.5 px-2">
                      <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#0B2252] text-white shadow-sm">
                        <svg
                          aria-hidden="true"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 21h18" />
                          <path d="M5 21V7l8-4v18" />
                          <path d="M19 21V11l-6-4" />
                          <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                        </svg>
                      </span>
                      <div className="font-jakarta font-extrabold text-[18px] sm:text-[20px] tracking-[0.06em] text-[#0B2252] leading-none">
                        CHOITHRAMS
                      </div>
                      <div className="font-jakarta font-bold text-[10px] sm:text-[11px] tracking-[0.24em] text-[#1B66D1] uppercase leading-none">
                        ACCOMMODATION
                      </div>
                    </div>
                  )}
                </div>

                {/* Uniform-Height Bottom Info Footer (Aligned Divider Plane Across All 4 Cards) */}
                <div className="shrink-0 w-full border-t border-slate-100 px-3.5 py-2.5 sm:py-3 text-center flex flex-col justify-center min-h-[78px] sm:min-h-[84px] bg-white">
                  <div
                    style={{ WebkitFontSmoothing: "antialiased" }}
                    className="font-jakarta font-bold text-[13px] sm:text-[14.5px] text-[#0F172A] leading-tight"
                  >
                    {partner.name}
                  </div>
                  <div
                    style={{ WebkitFontSmoothing: "antialiased" }}
                    className="mt-1 flex items-start justify-center gap-1 font-jakarta text-[11.5px] sm:text-[12.5px] font-medium text-slate-700 leading-snug"
                  >
                    <svg
                      aria-hidden="true"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0 mt-[2px] text-[#1B66D1]"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{partner.locations}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
