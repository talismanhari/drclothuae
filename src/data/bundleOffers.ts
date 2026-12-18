import { buildWhatsAppUrl } from "@/lib/contact";

export type BundleOffer = {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  priceOrBadge: string;
  image: string;
  ctaText: string;
  ctaHref: string;
  external: boolean;
};

export const BUNDLE_OFFERS: BundleOffer[] = [
  {
    id: "family-wash-fold",
    title: "Family Wash & Fold",
    shortLabel: "Weekly household laundry",
    description:
      "Everyday clothes washed, dried, and neatly folded or set on hangers with 24-hour doorstep return across Dubai.",
    priceOrBadge: "24h Turnaround",
    image:
      "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=720&h=900&fit=crop&auto=format",
    ctaText: "Claim via WhatsApp",
    ctaHref: buildWhatsAppUrl("Hello DoctorCloth, I'd like to claim the Family Wash & Fold bundle."),
    external: true,
  },
  {
    id: "abaya-bisht-care",
    title: "Abaya & Bisht Care",
    shortLabel: "Traditional Emirati wear",
    description:
      "Gentle solvent cleaning and delicate steam finishing for Abayas, Sheilas, Kanduras, and Bishts—returned crisp on hangers.",
    priceOrBadge: "From AED 4* / pc",
    image: "/garments/abaya.jpg",
    ctaText: "Claim via WhatsApp",
    ctaHref: buildWhatsAppUrl("Hello DoctorCloth, I'd like to book the Abaya & Bisht Care bundle."),
    external: true,
  },
  {
    id: "office-shirts-pack",
    title: "Office Shirts Pack",
    shortLabel: "Crisp collar & cuff finish",
    description:
      "Weekly wash and precision steam pressing for work shirts, trousers, and tailored suits—packed folded or on hangers.",
    priceOrBadge: "From AED 2* / pc",
    image:
      "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?w=720&h=900&fit=crop&auto=format",
    ctaText: "Schedule Pickup",
    ctaHref: "#book",
    external: false,
  },
  {
    id: "curtains-carpet-refresh",
    title: "Curtains & Carpets",
    shortLabel: "Deep fabric deodorising",
    description:
      "Dust-free deep cleaning and fresh finishing for sheer curtains, blackout drapes, rugs, and sofa covers.",
    priceOrBadge: "From AED 12 / m²*",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=720&h=900&fit=crop&auto=format",
    ctaText: "Claim via WhatsApp",
    ctaHref: buildWhatsAppUrl("Hello DoctorCloth, I'd like a quote for the Curtains & Carpets Refresh bundle."),
    external: true,
  },
  {
    id: "express-same-day",
    title: "Express Same-Day",
    shortLabel: "Priority pickup & return",
    description:
      "Need garments ready fast? Priority steam pressing and express wash care with same-day doorstep delivery.",
    priceOrBadge: "Same-Day Express",
    image: "/garments/kandura.jpg",
    ctaText: "Claim via WhatsApp",
    ctaHref: buildWhatsAppUrl("Hello DoctorCloth, I'd like to book the Express Same-Day bundle."),
    external: true,
  },
];
