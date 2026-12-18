export type Service = {
  icon: string;
  title: string;
  desc: string;
  rateUnit: string;
  turnaround: string;
};

export type GarmentRate = {
  item: string;
  steamPress: number | null;
  washPress: number | null;
  dryClean: number | null;
  note?: string;
  detailed?: boolean;
};

export type FaqItem = {
  q: string;
  a: string;
};

export const SERVICES: Service[] = [
  {
    icon: "⊛",
    title: "Wash & Fold",
    desc: "Everyday garments washed, dried, and neatly folded or set on hangers with care-label sorting.",
    rateUnit: "Per KG / Per Piece",
    turnaround: "24h",
  },
  {
    icon: "◈",
    title: "Dry Cleaning",
    desc: "Specialist solvent care for suits, jackets, evening wear, and structured garments.",
    rateUnit: "From AED 4.00 / Piece",
    turnaround: "24–48h",
  },
  {
    icon: "◎",
    title: "Steam Pressing",
    desc: "Crisp steam finishing on hangers or folded for shirts, trousers, kanduras, and abayas.",
    rateUnit: "From AED 2.00 / Piece",
    turnaround: "24h",
  },
  {
    icon: "⊞",
    title: "Curtains",
    desc: "Deep fabric cleaning and deodorising for sheer and blackout curtains.",
    rateUnit: "From AED 12 / m²*",
    turnaround: "48h",
  },
  {
    icon: "▤",
    title: "Carpets & Rugs",
    desc: "Thorough extraction wash for household rugs, runners, and heavy carpets.",
    rateUnit: "From AED 12 / m²*",
    turnaround: "48–72h",
  },
  {
    icon: "✦",
    title: "Delicate Garments",
    desc: "Gentle cold-water and hand-finished treatment for silk, wool, lace, and embroidery.",
    rateUnit: "From AED 5.00 / Piece*",
    turnaround: "24–48h",
  },
  {
    icon: "⊕",
    title: "Clothing Repairs",
    desc: "Hemming, zip replacement, button stitching, and minor seam alterations.",
    rateUnit: "Quote at Pickup*",
    turnaround: "48h+",
  },
];

export const GARMENT_RATES: GarmentRate[] = [
  { item: "Shirt", steamPress: 2.0, washPress: 3.5, dryClean: 4.0 },
  { item: "Trouser", steamPress: 2.0, washPress: 3.5, dryClean: 4.0 },
  { item: "T-Shirt", steamPress: 2.0, washPress: 3.5, dryClean: 4.0 },
  { item: "Sweater", steamPress: 4.0, washPress: 5.0, dryClean: 6.0 },
  { item: "Jacket / Coat", steamPress: 8.0, washPress: 10.0, dryClean: 12.0 },
  { item: "Suit", steamPress: 10.0, washPress: 15.0, dryClean: 20.0 },
  { item: "Salwar Kameez", steamPress: 5.0, washPress: 7.0, dryClean: 10.0 },
  { item: "Kandura", steamPress: 4.0, washPress: 6.0, dryClean: 10.0 },
  { item: "Gatra", steamPress: 3.0, washPress: 3.0, dryClean: 5.0 },
  { item: "Lungi", steamPress: 2.0, washPress: 4.0, dryClean: 5.0 },
  { item: "Blouse", steamPress: 2.0, washPress: 3.0, dryClean: 4.0 },
  { item: "Abaya (Normal)", steamPress: 4.0, washPress: 10.0, dryClean: 15.0, detailed: true },
  { item: "Sheila / Scarf", steamPress: 2.0, washPress: 4.0, dryClean: 5.0 },
  { item: "Dress", steamPress: 5.0, washPress: 10.0, dryClean: 15.0, detailed: true },
  { item: "Sofa Cover", steamPress: 10.0, washPress: 20.0, dryClean: 25.0, detailed: true },
  { item: "Towel", steamPress: null, washPress: 4.0, dryClean: 5.0 },
  { item: "Bed Sheet Double", steamPress: null, washPress: null, dryClean: null, note: "As Per Size*", detailed: true },
  { item: "Pillow", steamPress: null, washPress: 10.0, dryClean: null },
  { item: "Blanket", steamPress: null, washPress: 10.0, dryClean: null, note: "AED 10 / 15 / 20 / 25*", detailed: true },
  { item: "Curtain / Carpet", steamPress: null, washPress: null, dryClean: null, note: "As Per Size (From AED 12 / m²)*", detailed: true },
  { item: "Shoes", steamPress: null, washPress: 15.0, dryClean: null, note: "Starting AED 15.00*", detailed: true },
];

export const ESTIMATED_PRICE_DISCLAIMER =
  "* This is an estimated price where discount and other things are not applicable yet.";

export const TIME_WINDOWS: string[] = [
  "9:30 – 11:00 AM",
  "1:00 – 3:00 PM",
  "4:00 – 6:00 PM",
  "7:30 – 10:30 PM",
];
