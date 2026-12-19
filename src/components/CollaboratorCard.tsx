import { useEffect, useRef, useState } from "react";

export type CollaboratorPartner = {
  id: string;
  name: string;
  locations: string;
  logoSrc: string;
  scaleClass?: string;
};

const DEFAULT_PARTNERS: CollaboratorPartner[] = [
  {
    id: "aster-clinic",
    name: "Aster Clinic",
    locations: "Liwan, Dubailand, DSO & Pavilion Mall",
    logoSrc: "/partners/aster-clinic.jpeg",
    scaleClass: "scale-100",
  },
  {
    id: "aster-pharmacy",
    name: "Aster Pharmacy",
    locations: "Pavilion Mall, International City",
    logoSrc: "/partners/aster-pharmacy.webp",
    scaleClass: "scale-[1.45]",
  },
  {
    id: "aster-opticals",
    name: "Aster Opticals",
    locations: "Pavilion Mall, International City",
    logoSrc: "/partners/aster-opticals.jpeg",
    scaleClass: "scale-[1.35]",
  },
];

const MOTION_DURATION_MS = 750;
const MOTION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const UNIFIED_TRANSITION = `transform ${MOTION_DURATION_MS}ms ${MOTION_EASING}, opacity ${MOTION_DURATION_MS}ms ${MOTION_EASING}`;

type CollaboratorCardProps = {
  partners?: CollaboratorPartner[];
  intervalMs?: number;
};

export default function CollaboratorCard({
  partners = DEFAULT_PARTNERS,
  intervalMs = 3500,
}: CollaboratorCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const prevActiveRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const total = partners.length;

  useEffect(() => {
    prevActiveRef.current = activeIndex;
  }, [activeIndex]);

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
        setActiveIndex((prev) => (prev - 1 + total) % total);
      });
    }, intervalMs);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, total, intervalMs]);

  const prevActive = prevActiveRef.current;

  return (
    <div className="w-[90vw] max-w-[400px] sm:max-w-[440px] mx-auto text-center overflow-x-clip pointer-events-none select-none cursor-default">
      {/* Top Label */}
      <div className="mb-3">
        <span className="inline-block font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase px-3.5 py-1 rounded-full bg-[#0B2252]/75 text-white border border-white/20 shadow-sm">
          Collaborators
        </span>
      </div>

      {/* Fixed-Height 3-Slot Vertical Carousel Stage (CLS = 0, GPU-only) */}
      <div
        style={{ contain: "layout paint" }}
        className="relative h-[312px] sm:h-[340px] w-full flex items-center justify-center overflow-hidden [--slot-y:130px] sm:[--slot-y:142px]"
      >
        {partners.map((partner, idx) => {
          let offset = idx - activeIndex;
          if (offset > Math.floor(total / 2)) offset -= total;
          if (offset < -Math.floor(total / 2)) offset += total;

          let prevOffset = idx - prevActive;
          if (prevOffset > Math.floor(total / 2)) prevOffset -= total;
          if (prevOffset < -Math.floor(total / 2)) prevOffset += total;

          const wrapped = Math.abs(offset - prevOffset) > 1;
          const isCenter = offset === 0;
          const syncTransition = reducedMotion || wrapped ? "none" : UNIFIED_TRANSITION;
          const zIndex = isCenter ? 30 : 10;

          return (
            <div
              key={partner.id}
              aria-hidden={!isCenter}
              style={{
                transform: `translate3d(0, calc(${offset} * var(--slot-y)), 0)`,
                zIndex,
                backfaceVisibility: "hidden",
                willChange: "transform, opacity",
                transition: syncTransition,
              }}
              className="absolute inset-x-0 w-full flex items-center justify-center overflow-hidden"
            >
              {/* Expanded Spotlight Card (Active Center Only) */}
              <div
                style={{
                  opacity: isCenter ? 1 : 0,
                  transform: isCenter
                    ? "scale3d(1, 1, 1)"
                    : "scale3d(0.96, 0.22, 1)",
                  backfaceVisibility: "hidden",
                  willChange: "transform, opacity",
                  transition: syncTransition,
                }}
                className="w-full rounded-2xl bg-white border border-white/90 shadow-[0_20px_50px_rgba(15,23,42,0.20)] p-3.5 sm:p-4 overflow-hidden"
              >
                <div className="h-[90px] sm:h-[108px] w-full overflow-hidden flex items-center justify-center mb-2.5">
                  <img
                    src={partner.logoSrc}
                    alt={partner.name}
                    loading="eager"
                    decoding="async"
                    draggable={false}
                    style={{ filter: "brightness(1.06) contrast(1.08)" }}
                    className={`w-full h-full object-contain mix-blend-multiply select-none pointer-events-none ${
                      partner.scaleClass ?? "scale-100"
                    }`}
                  />
                </div>
                <div className="pt-2 border-t border-[#0F172A]/08">
                  <div className="font-jakarta font-bold text-[14px] sm:text-[15px] text-[#0F172A] leading-tight">
                    {partner.name}
                  </div>
                  <div className="flex items-center justify-center gap-1.5 font-jakarta text-[12px] sm:text-[13px] text-[#0F172A]/75 leading-snug mt-0.5">
                    <svg
                      aria-hidden="true"
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0 text-[#1B66D1]"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{partner.locations}</span>
                  </div>
                </div>
              </div>

              {/* Full-Width Minimized Bar (Top & Bottom Slots Only) */}
              <div
                style={{
                  opacity: isCenter ? 0 : 0.88,
                  transform: isCenter
                    ? "scale3d(1, 1.15, 1)"
                    : "scale3d(1, 1, 1)",
                  backfaceVisibility: "hidden",
                  willChange: "transform, opacity",
                  transition: syncTransition,
                }}
                className="absolute inset-x-0 w-full h-[42px] px-4 rounded-xl bg-[#0B2252]/60 border border-white/25 shadow-sm flex items-center justify-center gap-2 overflow-hidden"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/60 shrink-0" aria-hidden="true" />
                <span className="font-jakarta text-xs sm:text-sm font-medium tracking-wide text-white/90 truncate">
                  {partner.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
