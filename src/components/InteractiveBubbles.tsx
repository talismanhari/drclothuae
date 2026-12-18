import { useEffect, useRef, useState } from "react";

type BubbleSpec = {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  variant: "bubble-a" | "bubble-b" | "bubble-c";
  opacity: number;
};

const BUBBLES: BubbleSpec[] = [
  { id: 1, xPct: 6, yPct: 20, size: 62, variant: "bubble-a", opacity: 0.72 },
  { id: 2, xPct: 14, yPct: 38, size: 32, variant: "bubble-b", opacity: 0.62 },
  { id: 3, xPct: 8, yPct: 64, size: 46, variant: "bubble-c", opacity: 0.58 },
  { id: 4, xPct: 19, yPct: 78, size: 26, variant: "bubble-a", opacity: 0.55 },
  { id: 5, xPct: 24, yPct: 26, size: 22, variant: "bubble-c", opacity: 0.5 },
  { id: 6, xPct: 90, yPct: 22, size: 68, variant: "bubble-b", opacity: 0.68 },
  { id: 7, xPct: 82, yPct: 42, size: 34, variant: "bubble-c", opacity: 0.62 },
  { id: 8, xPct: 88, yPct: 66, size: 48, variant: "bubble-a", opacity: 0.58 },
  { id: 9, xPct: 76, yPct: 80, size: 26, variant: "bubble-b", opacity: 0.52 },
  { id: 10, xPct: 75, yPct: 25, size: 20, variant: "bubble-a", opacity: 0.5 },
];

export default function InteractiveBubbles() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null);
  const [popped, setPopped] = useState<Record<number, boolean>>({});

  useEffect(() => {
    function onMove(e: PointerEvent) {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) {
        setPointer(null);
        return;
      }
      setPointer({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
      });
    }
    function onLeave() {
      setPointer(null);
    }
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  function popBubble(id: number) {
    if (popped[id]) return;
    setPopped((p) => ({ ...p, [id]: true }));
    setTimeout(() => {
      setPopped((p) => {
        const next = { ...p };
        delete next[id];
        return next;
      });
    }, 1100);
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[5]"
    >
      {BUBBLES.map((b) => {
        let pushX = 0;
        let pushY = 0;
        if (pointer) {
          const dx = b.xPct - pointer.x;
          const dy = b.yPct - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 18 && dist > 0.1) {
            const force = ((18 - dist) / 18) * 34;
            pushX = (dx / dist) * force;
            pushY = (dy / dist) * force;
          }
        }
        const isPopped = Boolean(popped[b.id]);

        return (
          <div
            key={b.id}
            style={{
              left: `${b.xPct}%`,
              top: `${b.yPct}%`,
              transform: `translate3d(${pushX.toFixed(1)}px, ${pushY.toFixed(1)}px, 0)`,
              transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
            className="absolute"
          >
            <button
              type="button"
              tabIndex={-1}
              onClick={() => popBubble(b.id)}
              style={{
                width: b.size,
                height: b.size,
                opacity: b.opacity,
              }}
              className={`pointer-events-auto hero-bubble ${b.variant} ${isPopped ? "bubble-pop" : ""} hover:scale-110 transition-transform`}
            />
          </div>
        );
      })}
    </div>
  );
}
