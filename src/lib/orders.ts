export type Order = {
  id: string;
  name: string;
  phone: string;
  address: string;
  service: string;
  slot: string;
  price: number;
  createdAt: number;
};

export type OrderInput = Omit<Order, "id" | "createdAt">;

export const STAGES = ["Order Placed", "Picked Up", "In Cleaning", "Out for Delivery", "Delivered"] as const;
export type Stage = (typeof STAGES)[number];

/** Cumulative hour thresholds at which each stage begins. Aligned with the site's 24h turnaround claim. */
const STAGE_START_HOURS = [0, 1, 4, 20, 22];
const TOTAL_CYCLE_HOURS = 24;

const ORDERS_KEY = "doctorcloth_orders";
const LAST_ORDER_KEY = "doctorcloth_last_order";
export const ORDER_CREATED_EVENT = "doctorcloth:order-created";

export type OrderStatus = {
  stageIndex: number;
  stageLabel: Stage;
  progressPercent: number;
  etaLabel: string;
};

export function getOrderStatus(createdAt: number, now: number = Date.now(), simulatedStage?: number): OrderStatus {
  let stageIndex: number;

  if (simulatedStage !== undefined) {
    stageIndex = Math.max(0, Math.min(simulatedStage, STAGES.length - 1));
  } else {
    const elapsedHours = Math.max(0, (now - createdAt) / 3_600_000);
    stageIndex = 0;
    for (let i = STAGE_START_HOURS.length - 1; i >= 0; i--) {
      if (elapsedHours >= STAGE_START_HOURS[i]) {
        stageIndex = i;
        break;
      }
    }
  }

  const progressPercent =
    simulatedStage !== undefined
      ? Math.round((stageIndex / (STAGES.length - 1)) * 100)
      : Math.min(100, Math.round((Math.max(0, (now - createdAt) / 3_600_000) / TOTAL_CYCLE_HOURS) * 100));

  const readyDate = new Date(createdAt + STAGE_START_HOURS[STAGES.length - 1] * 3_600_000);
  const etaLabel =
    stageIndex === STAGES.length - 1
      ? "Delivered"
      : `Ready by ${readyDate.toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}`;

  return {
    stageIndex,
    stageLabel: STAGES[stageIndex],
    progressPercent,
    etaLabel,
  };
}

function readOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Storage unavailable (private browsing, quota) — order still returned to caller for this session.
  }
}

function generateOrderId(): string {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `DC-${n}`;
}

export function createOrder(input: OrderInput): Order {
  const orders = readOrders();
  let id = generateOrderId();
  while (orders.some((o) => o.id === id)) id = generateOrderId();

  const order: Order = { ...input, id, createdAt: Date.now() };
  orders.unshift(order);
  writeOrders(orders.slice(0, 25));

  try {
    localStorage.setItem(LAST_ORDER_KEY, id);
  } catch {
    // ignore
  }

  window.dispatchEvent(new CustomEvent<Order>(ORDER_CREATED_EVENT, { detail: order }));

  return order;
}

export function getOrder(id: string): Order | undefined {
  const normalized = id.trim().toUpperCase();
  return readOrders().find((o) => o.id.toUpperCase() === normalized);
}

const DEMO_SERVICES: { name: string; price: number }[] = [
  { name: "Wash & Fold", price: 0 },
  { name: "Dry Cleaning", price: 0 },
  { name: "Steam Pressing", price: 0 },
  { name: "Delicate Garments", price: 0 },
];

/**
 * Any code typed into the tracker resolves to a view: a real saved order if it
 * matches, otherwise a deterministic preview built from the code itself (same
 * input always reproduces the same stage, so it reads as a real lookup, not
 * randomness).
 */
export function resolveOrder(id: string): Order {
  const trimmed = id.trim();
  const real = getOrder(trimmed);
  if (real) return real;

  const normalized = trimmed.toUpperCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;

  const hoursAgo = hash % 26;
  const displayId = /^DC-/.test(normalized) ? normalized : `DC-${normalized}`;
  const demo = DEMO_SERVICES[hash % DEMO_SERVICES.length];

  return {
    id: displayId,
    name: "Guest",
    phone: "",
    address: "",
    service: demo.name,
    slot: "",
    price: demo.price,
    createdAt: Date.now() - hoursAgo * 3_600_000,
  };
}

export function getRecentOrders(limit: number = 5): Order[] {
  return readOrders().slice(0, limit);
}

export function getLastOrderId(): string | undefined {
  try {
    return localStorage.getItem(LAST_ORDER_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}
