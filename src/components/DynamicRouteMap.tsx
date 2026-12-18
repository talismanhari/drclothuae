import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ADDRESS_LINE, HOURS_LABEL, PHONE_DISPLAY, TEL, WA } from "@/lib/contact";
import logo from "@/assets/logo.png";

const STORE = { lat: 25.16383, lng: 55.40987 };
const DEFAULT_CUSTOMER = { lat: 25.1695, lng: 55.4018 };
const TILE_SIZE = 256;
const GMAPS_DIR_URL = `https://www.google.com/maps/dir/?api=1&destination=${STORE.lat},${STORE.lng}`;

type LatLng = { lat: number; lng: number };

function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const h =
    s1 * s1 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * s2 * s2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function project(lat: number, lng: number, zoom: number) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sin = Math.sin((lat * Math.PI) / 180);
  const clamped = Math.max(-0.9999, Math.min(0.9999, sin));
  const y = (0.5 - Math.log((1 + clamped) / (1 - clamped)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function unproject(x: number, y: number, zoom: number): LatLng {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat, lng };
}

function pickZoom(a: LatLng, b: LatLng, width: number, height: number): number {
  for (let z = 16; z >= 11; z--) {
    const pa = project(a.lat, a.lng, z);
    const pb = project(b.lat, b.lng, z);
    const dx = Math.abs(pa.x - pb.x);
    const dy = Math.abs(pa.y - pb.y);
    if (dx < width * 0.62 && dy < height * 0.56) return z;
  }
  return 11;
}

export default function DynamicRouteMap() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 960, height: 460 });
  const [customer, setCustomer] = useState<LatLng>(DEFAULT_CUSTOMER);
  const [hasGps, setHasGps] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [routeCoords, setRouteCoords] = useState<LatLng[]>([DEFAULT_CUSTOMER, STORE]);
  const [isFallbackRoute, setIsFallbackRoute] = useState(false);
  const [routeInfo, setRouteInfo] = useState<{ km: string; min: number | null }>({
    km: haversineKm(DEFAULT_CUSTOMER, STORE).toFixed(1),
    min: null,
  });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth || 960, height: el.clientHeight || 460 });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fetchRoute = useCallback(async (from: LatLng) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${STORE.lng},${STORE.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error("osrm");
      const data = await res.json();
      const route = data?.routes?.[0];
      const coords: [number, number][] | undefined = route?.geometry?.coordinates;
      if (coords && coords.length > 1) {
        setRouteCoords(coords.map(([lng, lat]) => ({ lat, lng })));
        setIsFallbackRoute(false);
        setRouteInfo({
          km: (route.distance / 1000).toFixed(1),
          min: Math.max(1, Math.round(route.duration / 60)),
        });
        return;
      }
    } catch {
      clearTimeout(timer);
    }
    setRouteCoords([from, STORE]);
    setIsFallbackRoute(true);
    setRouteInfo({
      km: haversineKm(from, STORE).toFixed(1),
      min: null,
    });
  }, []);

  useEffect(() => {
    fetchRoute(customer);
  }, [customer, fetchRoute]);

  function handleUseGps() {
    if (!("geolocation" in navigator)) {
      setLocError("Geolocation is not supported by this browser.");
      return;
    }
    setLocating(true);
    setLocError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomer({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setHasGps(true);
        setLocating(false);
      },
      () => {
        setLocating(false);
        setLocError("Location permission denied — tap anywhere on the map or open Google Maps.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  const zoom = useMemo(() => pickZoom(customer, STORE, size.width, size.height), [customer, size]);

  const center = useMemo(
    () => ({
      lat: (customer.lat + STORE.lat) / 2,
      lng: (customer.lng + STORE.lng) / 2,
    }),
    [customer]
  );

  const centerPx = useMemo(() => project(center.lat, center.lng, zoom), [center, zoom]);

  const toScreen = useCallback(
    (pt: LatLng) => {
      const p = project(pt.lat, pt.lng, zoom);
      return {
        x: p.x - (centerPx.x - size.width / 2),
        y: p.y - (centerPx.y - size.height / 2),
      };
    },
    [centerPx, size, zoom]
  );

  const tiles = useMemo(() => {
    const left = centerPx.x - size.width / 2;
    const top = centerPx.y - size.height / 2;
    const minTx = Math.floor(left / TILE_SIZE);
    const maxTx = Math.floor((left + size.width) / TILE_SIZE);
    const minTy = Math.floor(top / TILE_SIZE);
    const maxTy = Math.floor((top + size.height) / TILE_SIZE);
    const maxIdx = Math.pow(2, zoom);

    const list: { key: string; url: string; x: number; y: number }[] = [];
    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let ty = minTy; ty <= maxTy; ty++) {
        if (ty < 0 || ty >= maxIdx) continue;
        const wrappedX = ((tx % maxIdx) + maxIdx) % maxIdx;
        list.push({
          key: `${zoom}-${tx}-${ty}`,
          url: `https://tile.openstreetmap.org/${zoom}/${wrappedX}/${ty}.png`,
          x: tx * TILE_SIZE - left,
          y: ty * TILE_SIZE - top,
        });
      }
    }
    return list;
  }, [centerPx, size, zoom]);

  const storePt = toScreen(STORE);
  const customerPt = toScreen(customer);
  const routePointsAttr = routeCoords
    .map((pt) => {
      const s = toScreen(pt);
      return `${s.x.toFixed(1)},${s.y.toFixed(1)}`;
    })
    .join(" ");

  function handleMapClick(e: React.MouseEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-map-control]")) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const worldX = centerPx.x - size.width / 2 + (e.clientX - rect.left);
    const worldY = centerPx.y - size.height / 2 + (e.clientY - rect.top);
    setCustomer(unproject(worldX, worldY, zoom));
    setHasGps(false);
    setLocError(null);
  }

  return (
    <section
      id="contact"
      className="py-16 sm:py-24 text-[#0F172A] border-t border-[#1B66D1]/10 bg-[linear-gradient(135deg,#FFFFFF_0%,#D9ECFF_28%,#F5FAFF_52%,#B8DBFF_76%,#FFFFFF_100%)]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Minimal Glass Header & Controls */}
        <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-[#1B66D1]/15 p-6 sm:p-8 mb-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="font-jakarta text-[11px] font-bold tracking-[0.22em] uppercase text-[#1B66D1] mb-2">
              Visit Us
            </div>
            <h2
              className="font-jakarta font-semibold text-[#0F172A] tracking-tight leading-tight mb-2"
              style={{ fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)" }}
            >
              Find DoctorCloth in Russia Cluster
            </h2>
            <p className="font-jakarta text-[#0F172A]/75 text-[15px]">
              {ADDRESS_LINE} · <span className="text-[#0F172A] font-semibold tabular-nums">{HOURS_LABEL}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleUseGps}
              disabled={locating}
              className="inline-flex items-center gap-2.5 rounded-full bg-[#0B2252] text-white hover:bg-[#1B66D1] disabled:opacity-60 font-jakarta text-[13px] font-semibold pl-4 pr-2 py-1.5 min-h-[40px] transition-colors"
            >
              <span>{locating ? "Locating..." : "Show My Location & Distance"}</span>
              <span className="w-6 h-6 rounded-full bg-white text-[#0B2252] flex items-center justify-center text-[11px] font-bold">
                →
              </span>
            </button>

            <a
              href={TEL}
              className="inline-flex items-center rounded-full bg-white/85 hover:bg-white border border-[#0F172A]/15 text-[#0F172A] font-jakarta text-[13px] font-medium px-4 py-2 min-h-[40px] transition-colors tabular-nums"
            >
              Call {PHONE_DISPLAY}
            </a>

            <a
              href={WA}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-white/85 hover:bg-white border border-[#0F172A]/15 text-[#0F172A] font-jakarta text-[13px] font-medium px-4 py-2 min-h-[40px] transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>

        {locError && (
          <div className="mb-4 rounded-xl bg-white/85 border border-[#0F172A]/12 px-4 py-2.5 font-jakarta text-[13px] text-[#0F172A]/85">
            {locError}
          </div>
        )}

        {/* Interactive Zero-Cost OpenStreetMap + OSRM Route */}
        <div
          ref={boxRef}
          onClick={handleMapClick}
          role="region"
          aria-label="Interactive route map to DoctorCloth"
          className="relative w-full h-[380px] md:h-[460px] rounded-2xl overflow-hidden border border-[#1B66D1]/20 bg-[#E8F1FC] shadow-lg cursor-crosshair select-none"
        >
          {tiles.map((t) => (
            <img
              key={t.key}
              src={t.url}
              alt=""
              draggable={false}
              style={{
                left: t.x,
                top: t.y,
                width: TILE_SIZE,
                height: TILE_SIZE,
                filter: "contrast(1.04) saturate(0.85)",
              }}
              className="absolute pointer-events-none max-w-none"
            />
          ))}

          {/* Route Polyline */}
          <svg
            aria-hidden="true"
            width={size.width}
            height={size.height}
            className="absolute inset-0 pointer-events-none"
          >
            <polyline
              points={routePointsAttr}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.9"
            />
            <polyline
              points={routePointsAttr}
              fill="none"
              stroke="#1B66D1"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={isFallbackRoute ? "7 7" : undefined}
            />
          </svg>

          {/* Pulsing Blue User Pin */}
          <div
            style={{ left: customerPt.x, top: customerPt.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 flex flex-col items-center"
          >
            <span className="mb-1 px-2.5 py-0.5 rounded-full bg-[#0F172A] text-white font-jakarta text-[11px] font-bold shadow">
              {hasGps ? "You" : "Pickup"}
            </span>
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1B66D1] opacity-60" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#1B66D1] border-2 border-white shadow-md" />
            </span>
          </div>

          {/* DoctorCloth Store Pin */}
          <div
            style={{ left: storePt.x, top: storePt.y }}
            className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-10 flex flex-col items-center pb-2"
          >
            <div className="bg-white rounded-2xl px-3 py-2 shadow-xl border border-[#0F172A]/12 flex items-center gap-2.5">
              <img src={logo} alt="DoctorCloth" className="h-7 w-auto object-contain" />
              <div className="text-left leading-tight">
                <div className="font-jakarta font-bold text-[12px] text-[#0F172A]">DoctorCloth</div>
                <div className="font-jakarta text-[11px] text-[#0F172A]/65">Shop 13, W 2</div>
              </div>
            </div>
            <span className="mt-1.5 w-3.5 h-3.5 rounded-full bg-[#0B2252] border-2 border-white shadow-md" />
          </div>

          {/* Minimal Glass Distance / ETA Badge + Google Maps Directions */}
          <div
            data-map-control
            className="absolute top-4 left-4 right-4 sm:right-auto z-20 flex flex-wrap items-center gap-2"
          >
            <div className="bg-[#132533]/85 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 font-jakarta text-[13px] font-medium text-white tabular-nums">
              {routeInfo.min !== null
                ? `${routeInfo.km} km · ~${routeInfo.min} min drive`
                : `${routeInfo.km} km away`}
            </div>
            <a
              href={GMAPS_DIR_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/95 hover:bg-white text-[#0F172A] font-jakarta text-[13px] font-semibold px-4 py-1.5 rounded-full border border-[#0F172A]/10 transition-colors"
            >
              Open in Google Maps Directions →
            </a>
          </div>

          {/* Required OSM Attribution */}
          <div
            data-map-control
            className="absolute bottom-2 right-2 z-20 bg-white/85 px-2 py-0.5 rounded text-[10px] font-jakarta text-[#0F172A]/75"
          >
            ©{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              OpenStreetMap
            </a>{" "}
            contributors
          </div>
        </div>
      </div>
    </section>
  );
}
