import { useEffect, useRef, useState } from "react";

export const ENABLE_CHRISTMAS_THEME = true;

const AFK_DELAY_MS = 2200;
const MAX_SNOWBANK_PX = 28;

type Flake = {
  x: number;
  y: number;
  size: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  rot: number;
  vRot: number;
};

function createSnowflakeSprite(): HTMLCanvasElement {
  const s = 96;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d");
  if (!ctx) return c;

  const cx = s / 2;
  const cy = s / 2;
  const armLen = s * 0.41;

  ctx.translate(cx, cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);

    // Main crystalline spine
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -armLen);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
    ctx.lineWidth = 3.2;
    ctx.stroke();

    ctx.strokeStyle = "rgba(186, 230, 253, 0.75)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner & outer V-branches matching 6-point crystal geometry
    const branches = [
      { y: -armLen * 0.42, len: armLen * 0.28, w: 2.4 },
      { y: -armLen * 0.7, len: armLen * 0.22, w: 2.2 },
    ];
    for (const b of branches) {
      ctx.beginPath();
      ctx.moveTo(0, b.y);
      ctx.lineTo(-b.len * 0.72, b.y - b.len * 0.68);
      ctx.moveTo(0, b.y);
      ctx.lineTo(b.len * 0.72, b.y - b.len * 0.68);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
      ctx.lineWidth = b.w;
      ctx.stroke();
    }

    // Faceted tip diamond
    ctx.beginPath();
    ctx.moveTo(0, -armLen - 2);
    ctx.lineTo(3.2, -armLen + 4);
    ctx.lineTo(0, -armLen + 8);
    ctx.lineTo(-3.2, -armLen + 4);
    ctx.closePath();
    ctx.fillStyle = "rgba(224, 242, 254, 0.95)";
    ctx.fill();

    ctx.restore();
  }

  // Tiny center crystal ring
  ctx.beginPath();
  ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.fill();

  return c;
}

function makeFlake(width: number, height: number, randomY: boolean): Flake {
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -24,
    size: 10 + Math.random() * 12,
    vy: 0.42 + Math.random() * 0.65,
    vx: 0.1 + Math.random() * 0.26,
    alpha: 0.45 + Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.55,
  };
}

export function ChristmasLogoHat() {
  if (!ENABLE_CHRISTMAS_THEME) return null;
  return (
    <img
      src="/christmas-hat.png"
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none select-none absolute -top-3 -left-2.5 z-20 w-[26px] sm:w-[32px] h-auto -rotate-12 object-contain drop-shadow-md"
    />
  );
}

const FOOTER_SNOW_MAX_PX = 12;
const FOOTER_IDLE_DELAY_SEC = 14;
const FOOTER_ACCUM_SECONDS = 150;
const FOOTER_MAX_FROST_OPACITY = 0.32;

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function paintCornerHoarfrost(canvas: HTMLCanvasElement, corner: "bl" | "br") {
  const size = 140;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, size, size);

  const originX = corner === "bl" ? 0 : size;
  const originY = size;
  const rand = seededRand(corner === "bl" ? 1225 : 2512);

  // Soft base ice haze
  const haze = ctx.createRadialGradient(originX, originY, 4, originX, originY, size * 0.92);
  haze.addColorStop(0, "rgba(220, 238, 255, 0.12)");
  haze.addColorStop(0.5, "rgba(180, 210, 240, 0.04)");
  haze.addColorStop(1, "rgba(180, 210, 240, 0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, size, size);

  // 2,400+ fine sub-pixel crystalline rime speckles dense at corner border
  for (let i = 0; i < 2400; i++) {
    const r = Math.pow(rand(), 1.9) * size * 0.92;
    const theta = rand() * (Math.PI / 2);
    const dx = Math.cos(theta) * r;
    const dy = Math.sin(theta) * r;
    const x = corner === "bl" ? originX + dx : originX - dx;
    const y = originY - dy;
    const falloff = Math.max(0, 1 - r / (size * 0.92));
    const alpha = (0.08 + rand() * 0.34) * falloff;
    const dotR = 0.5 + rand() * 1.0;
    ctx.fillStyle = `rgba(235, 246, 255, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, y, dotR, dotR);
  }

  // Delicate organically curved feather-frost tendrils (strictly outer 60-95px)
  const growTendril = (x: number, y: number, angle: number, len: number, depth: number) => {
    if (depth > 3 || len < 4) return;
    const steps = 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    let cx = x;
    let cy = y;
    let a = angle;
    for (let s = 0; s < steps; s++) {
      a += (rand() - 0.5) * 0.42;
      cx += Math.cos(a) * (len / steps);
      cy += Math.sin(a) * (len / steps);
      ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = `rgba(220, 238, 255, ${(0.15 - depth * 0.025).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.4, 0.7 - depth * 0.1);
    ctx.stroke();

    if (rand() > 0.25) growTendril(cx, cy, a + (rand() - 0.5) * 0.7, len * 0.68, depth + 1);
    if (rand() > 0.45) growTendril(cx, cy, a + (rand() > 0.5 ? 0.55 : -0.55), len * 0.55, depth + 1);
  };

  for (let i = 0; i < 9; i++) {
    const baseAngle =
      corner === "bl"
        ? -Math.PI * (0.08 + (i / 9) * 0.38)
        : -Math.PI * (0.54 + (i / 9) * 0.38);
    growTendril(originX, originY, baseAngle, 22 + rand() * 18, 0);
  }
}

export function ChristmasFooterFrost() {
  const containerRef = useRef<HTMLDivElement>(null);
  const snowCanvasRef = useRef<HTMLCanvasElement>(null);
  const blFrostRef = useRef<HTMLCanvasElement>(null);
  const brFrostRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [frostAlpha, setFrostAlpha] = useState(0);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME || reducedMotion) return;
    if (blFrostRef.current) paintCornerHoarfrost(blFrostRef.current, "bl");
    if (brFrostRef.current) paintCornerHoarfrost(brFrostRef.current, "br");
  }, [reducedMotion]);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME || reducedMotion) return;
    const container = containerRef.current;
    const canvas = snowCanvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = container.clientWidth || 1200;
    const height = 20;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = container.clientWidth || 1200;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    let isVisible = false;
    let visibleElapsed = 0;
    let lastTime = performance.now();
    let lastUiFrost = 0;
    let rafId = 0;

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isVisible) {
        visibleElapsed += dt;
      }

      const raw = Math.max(
        0,
        Math.min(1, (visibleElapsed - FOOTER_IDLE_DELAY_SEC) / FOOTER_ACCUM_SECONDS)
      );
      // One-way smooth ease-out curve
      const eased = 1 - Math.pow(1 - raw, 3);

      const nextFrost = Math.round(eased * FOOTER_MAX_FROST_OPACITY * 100) / 100;
      if (Math.abs(nextFrost - lastUiFrost) >= 0.01) {
        lastUiFrost = nextFrost;
        setFrostAlpha(nextFrost);
      }

      ctx.clearRect(0, 0, width, height);

      if (eased > 0.005) {
        const maxH = eased * FOOTER_SNOW_MAX_PX;
        const grad = ctx.createLinearGradient(0, 0, 0, maxH + 2);
        grad.addColorStop(0, "rgba(235, 243, 252, 0.94)");
        grad.addColorStop(1, "rgba(190, 215, 242, 0.55)");

        ctx.beginPath();
        ctx.moveTo(0, 0);
        const step = 6;
        for (let x = 0; x <= width + step; x += step) {
          const edgeTaper = Math.min(1, x / 72, (width - x) / 72);
          const irregularity =
            Math.sin(x * 0.009 + 0.3) * 0.22 +
            Math.cos(x * 0.027 + 1.1) * 0.12 +
            Math.sin(x * 0.071) * 0.06 +
            0.66;
          const y = Math.max(0, maxH * irregularity * edgeTaper);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, 0);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      if (raw < 1) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [reducedMotion]);

  if (!ENABLE_CHRISTMAS_THEME || reducedMotion) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Top-edge slow-accumulating organic snowbank */}
      <canvas ref={snowCanvasRef} className="absolute top-0 left-0 block" />

      {/* Hyper-realistic outer-corner hoarfrost (center kept 100% crystal clear) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: frostAlpha }}
      >
        <div
          className="absolute top-0 left-0 w-36 h-36"
          style={{
            background:
              "radial-gradient(circle at 0% 0%, rgba(220, 238, 255, 0.12) 0%, rgba(180, 210, 240, 0.04) 50%, transparent 76%)",
          }}
        />
        <div
          className="absolute top-0 right-0 w-36 h-36"
          style={{
            background:
              "radial-gradient(circle at 100% 0%, rgba(220, 238, 255, 0.12) 0%, rgba(180, 210, 240, 0.04) 50%, transparent 76%)",
          }}
        />
        <canvas ref={blFrostRef} className="absolute bottom-0 left-0 block" />
        <canvas ref={brFrostRef} className="absolute bottom-0 right-0 block" />
      </div>
    </div>
  );
}

export default function ChristmasSnowOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [frostOpacity, setFrostOpacity] = useState(0);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!ENABLE_CHRISTMAS_THEME || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sprite = createSnowflakeSprite();
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes: Flake[] = [];

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 24 : 42;
      if (flakes.length !== targetCount) {
        flakes = Array.from({ length: targetCount }, () => makeFlake(width, height, true));
      }
    };

    setupSize();

    let lastActivity = performance.now();
    let snowProgress = 0;
    let lastFrame = performance.now();
    let lastFrostUi = 0;
    let rafId = 0;

    const markActive = () => {
      lastActivity = performance.now();
    };

    const events: (keyof WindowEventMap)[] = [
      "mousemove",
      "scroll",
      "keydown",
      "touchstart",
      "pointerdown",
    ];
    events.forEach((ev) => window.addEventListener(ev, markActive, { passive: true }));
    window.addEventListener("resize", setupSize, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      const isAfk = now - lastActivity >= AFK_DELAY_MS;
      if (isAfk) {
        snowProgress = Math.min(1, snowProgress + dt * 0.14);
      } else {
        snowProgress = Math.max(0, snowProgress - dt * 0.55);
      }

      const nextFrost = Math.round(snowProgress * 45) / 100;
      if (Math.abs(nextFrost - lastFrostUi) >= 0.02) {
        lastFrostUi = nextFrost;
        setFrostOpacity(nextFrost);
      }

      ctx.clearRect(0, 0, width, height);

      // Draw pre-rendered 6-pointed crystalline snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * (dt * 60);
        f.x += (f.vx + Math.sin(now * 0.0008 + f.phase) * 0.16) * (dt * 60);
        f.rot += f.vRot * dt;

        if (f.y > height + 24 || f.x > width + 24) {
          flakes[i] = makeFlake(width, height, false);
          if (f.x > width + 24) {
            flakes[i].x = -16;
            flakes[i].y = Math.random() * height;
          }
          continue;
        }

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ctx.restore();
      }

      // Draw granular organic snowbank along bottom edge (reference-matched bumpy crust)
      if (snowProgress > 0.005) {
        const baseH = snowProgress * MAX_SNOWBANK_PX;
        const grad = ctx.createLinearGradient(0, height - baseH - 6, 0, height);
        grad.addColorStop(0, `rgba(220, 238, 255, ${0.92 * Math.min(1, snowProgress * 1.4)})`);
        grad.addColorStop(0.28, `rgba(244, 249, 255, ${0.96 * Math.min(1, snowProgress * 1.4)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${0.98 * Math.min(1, snowProgress * 1.4)})`);

        ctx.beginPath();
        ctx.moveTo(0, height);
        const step = 4;
        for (let x = 0; x <= width + step; x += step) {
          const bump =
            Math.sin(x * 0.016 + 0.4) * 0.22 +
            Math.cos(x * 0.047) * 0.14 +
            Math.sin(x * 0.13 + 1.7) * 0.09 +
            Math.cos(x * 0.29) * 0.05 +
            0.72;
          const y = height - baseH * bump;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      events.forEach((ev) => window.removeEventListener(ev, markActive));
      window.removeEventListener("resize", setupSize);
    };
  }, [reducedMotion]);

  if (!ENABLE_CHRISTMAS_THEME || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 z-50 overflow-hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* Subtle AFK Frostbite Edge Vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: frostOpacity,
          background:
            "radial-gradient(ellipse 80% 74% at 50% 50%, transparent 62%, rgba(186, 230, 253, 0.52) 86%, rgba(224, 242, 254, 0.85) 95%, rgba(255, 255, 255, 0.92) 100%)",
          boxShadow: "inset 0 0 48px rgba(186, 230, 253, 0.65)",
        }}
      />

      {/* Single Lightweight Sprite-Cached Snow + AFK Snowbank Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
