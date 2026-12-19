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

  // Replicate video_1.mp4 horizontal depth carousel: Right -> Center -> Left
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

  const prevActive = prevActiveRef.current;

  return (
    <div className="w-full max-w-[540px] mx-auto text-center overflow-x-clip pointer-events-none select-none cursor-default">
      {/* Top Label */}
      <div className="mb-3">
        <span className="inline-block font-jakarta text-[11px] font-bold tracking-[0.2em] uppercase px-3.5 py-1 rounded-full bg-[#0B2252]/75 text-white border border-white/20 shadow-sm">
          Collaborators
        </span>
      </div>

      {/* Fixed-Height 3-Card Horizontal Depth Stage (CLS = 0, Zero Tilt) */}
      <div
        style={{ contain: "layout paint" }}
        className="relative h-[236px] sm:h-[268px] w-full flex items-center justify-center overflow-hidden [--card-x:44%] sm:[--card-x:58%]"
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
          const scale = isCenter ? 1 : 0.8;
          const opacity = wrapped ? 0.45 : isCenter ? 1 : 0.6;
          const zIndex = wrapped ? 0 : isCenter ? 30 : 10;

          return (
            <div
              key={partner.id}
              aria-hidden={!isCenter}
              style={{
                transform: `translate3d(calc(${offset} * var(--card-x)), 0, 0) scale3d(${scale}, ${scale}, 1)`,
                opacity,
                zIndex,
                isolation: "isolate",
                maskImage: "radial-gradient(white, black)",
                WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                willChange: "transform, opacity",
                transition: reducedMotion || wrapped ? "none" : UNIFIED_TRANSITION,
              }}
              className={`absolute w-[230px] h-[220px] sm:w-[270px] sm:h-[250px] rounded-[24px] sm:rounded-[28px] bg-white border border-white/90 p-4 sm:p-5 flex flex-col justify-between overflow-hidden ${
                isCenter
                  ? "shadow-[0_20px_50px_rgba(15,23,42,0.16)]"
                  : "shadow-md"
              }`}
            >
              {/* Clean #FFFFFF Logo Stage */}
              <div className="h-[112px] sm:h-[130px] w-full bg-white overflow-hidden flex items-center justify-center">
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

              {/* Crisp Hairline Divider + Legible Text Footer */}
              <div className="pt-2.5 border-t border-[#0F172A]/10 text-center">
                <div className="font-jakarta font-bold text-[14px] sm:text-[15px] text-[#0F172A] leading-tight">
                  {partner.name}
                </div>
                <div className="font-jakarta text-[11.5px] sm:text-[12.5px] text-[#0F172A]/75 leading-snug mt-1">
                  {partner.locations}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Minimalist Indicator Pill Below */}
      <div className="mt-2.5 flex justify-center" aria-hidden="true">
        <div className="inline-flex items-center gap-1.5 bg-slate-900/55 backdrop-blur-md rounded-full px-3 py-1.5 shadow-sm">
          {partners.map((partner, idx) => {
            const isActive = idx === activeIndex;
            return (
              <span
                key={partner.id}
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                  isActive ? "bg-white" : "bg-white/40"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
