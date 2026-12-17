export type Service = {
  icon: string;
  title: string;
  desc: string;
  rateUnit: string;
  turnaround: string;
};

export type PriceItem = {
  item: string;
  category: "Wash & Fold" | "Dry Cleaning & Steam" | "Home & Delicate";
  unit: "Per KG" | "Per Piece" | "Per Panel" | "Per Sq.m";
  priceLabel: string;
  turnaround: string;
};

export type FaqItem = {
  q: string;
  a: string;
};

export const SERVICES: Service[] = [
  {
    icon: "⊛",
    title: "Wash & Fold",
    desc: "Everyday garments washed, dried, and neatly folded with care-label sorting.",
    rateUnit: "Per KG",
    turnaround: "24h",
  },
  {
    icon: "◈",
    title: "Dry Cleaning",
    desc: "Specialist solvent care for suits, jackets, evening wear, and structured garments.",
    rateUnit: "Per Piece",
    turnaround: "24–48h",
  },
  {
    icon: "◎",
    title: "Steam Pressing",
    desc: "Crisp steam finishing on hangers for shirts, trousers, kanduras, and abayas.",
    rateUnit: "Per Piece",
    turnaround: "24h",
  },
  {
    icon: "⊞",
    title: "Curtains",
    desc: "Deep fabric cleaning and deodorising for sheer and blackout curtains.",
    rateUnit: "Per Panel / KG",
    turnaround: "48h",
  },
  {
    icon: "▤",
    title: "Carpets & Rugs",
    desc: "Thorough extraction wash for household rugs, runners, and heavy carpets.",
    rateUnit: "Per Piece / Sq.m",
    turnaround: "48–72h",
  },
  {
    icon: "✦",
    title: "Delicate Garments",
    desc: "Gentle cold-water and hand-finished treatment for silk, wool, lace, and embroidery.",
    rateUnit: "Per Piece",
    turnaround: "24–48h",
  },
  {
    icon: "⊕",
    title: "Clothing Repairs",
    desc: "Hemming, zip replacement, button stitching, and minor seam alterations.",
    rateUnit: "Per Item",
    turnaround: "48h+",
  },
];

export const PRICE_LIST: PriceItem[] = [
  { item: "Everyday Wash & Fold", category: "Wash & Fold", unit: "Per KG", priceLabel: "Quote on WhatsApp", turnaround: "24 Hours" },
  { item: "Wash & Steam Press", category: "Wash & Fold", unit: "Per KG", priceLabel: "Quote on WhatsApp", turnaround: "24 Hours" },
  { item: "Shirt / Blouse (Dry Clean & Press)", category: "Dry Cleaning & Steam", unit: "Per Piece", priceLabel: "Quote on WhatsApp", turnaround: "24 Hours" },
  { item: "2-Piece Suit (Dry Clean & Press)", category: "Dry Cleaning & Steam", unit: "Per Piece", priceLabel: "Quote on WhatsApp", turnaround: "24–48 Hours" },
  { item: "Kandura / Abaya (Steam Press)", category: "Dry Cleaning & Steam", unit: "Per Piece", priceLabel: "Quote on WhatsApp", turnaround: "24 Hours" },
  { item: "Trousers / Skirt (Steam Press)", category: "Dry Cleaning & Steam", unit: "Per Piece", priceLabel: "Quote on WhatsApp", turnaround: "24 Hours" },
  { item: "Delicate Silk / Embellished Wear", category: "Home & Delicate", unit: "Per Piece", priceLabel: "Quote on WhatsApp", turnaround: "24–48 Hours" },
  { item: "Curtains (Sheer / Blackout)", category: "Home & Delicate", unit: "Per Panel", priceLabel: "Quote on WhatsApp", turnaround: "48 Hours" },
  { item: "Carpets & Area Rugs", category: "Home & Delicate", unit: "Per Sq.m", priceLabel: "Quote on WhatsApp", turnaround: "48–72 Hours" },
];

export const FAQS: FaqItem[] = [
  {
    q: "How does pickup and delivery work?",
    a: "Schedule a pickup online or on WhatsApp and choose a date and time slot that suits you. We collect your items from your door, clean them professionally, and deliver them back at your chosen time.",
  },
  {
    q: "How long does cleaning take?",
    a: "Most orders are cleaned and delivered back within 24 hours. Delicate garments, curtains, carpets, and clothing repairs may need 48–72 hours — we confirm the exact return time at pickup.",
  },
  {
    q: "What services do you offer?",
    a: "We offer Wash & Fold (per kg), Dry Cleaning, Steam Pressing, Curtains, Carpets & Rugs, Delicate Garment care, and Clothing Repairs 7 days a week.",
  },
  {
    q: "Which areas do you cover for pickup?",
    a: "We are based in Russia Cluster, International City, Dubai, and provide doorstep pickup across International City clusters and nearby Dubai communities.",
  },
  {
    q: "How do you care for delicate or tagged garments?",
    a: "Every item is checked against its care label, tagged to your order, and inspected before return so your garments are handled safely from pickup to delivery.",
  },
  {
    q: "What are your working hours and location?",
    a: "Open 7 days a week (Sunday to Saturday) from 9:30 AM to 11:00 PM at Shop 13, W 2, Russia Cluster, International City, Dubai. Call or WhatsApp +971 50 190 2039.",
  },
];

export const TIME_WINDOWS: string[] = [
  "9:30 – 11:00 AM",
  "1:00 – 3:00 PM",
  "4:00 – 6:00 PM",
  "7:30 – 10:30 PM",
];
