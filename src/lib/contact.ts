export const WA_NUMBER = "971501902039";
export const TEL_NUMBER = "+971501902039";
export const PHONE_DISPLAY = "+971 50 190 2039";
export const TEL = `tel:${TEL_NUMBER}`;
export const DOMAIN = "doctorcloth.ae";

export const ADDRESS_LINE = "Shop 13, W 2, Russia Cluster, International City, Dubai, UAE";
export const HOURS_LABEL = "Daily 9:30 AM to 11:00 PM";
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_LINE)}`;
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS_LINE)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

export function buildWhatsAppUrl(message: string, number: string = WA_NUMBER): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const WA = buildWhatsAppUrl(
  "Hello DoctorCloth Dubai, I would like to schedule a doorstep pickup."
);
