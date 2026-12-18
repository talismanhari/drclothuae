export const WA_NUMBER = "971501902039";
export const TEL_NUMBER = "+971501902039";
export const PHONE_DISPLAY = "+971 50 190 2039";
export const TEL = `tel:${TEL_NUMBER}`;
export const DOMAIN = "doctorcloth.ae";

export const ADDRESS_LINE = "Shop 13, W 2, Russia Cluster, International City, Dubai, UAE";
export const STORE_QUERY = "DoctorCloth, Shop 13, W-2, Russia Cluster, International City, Dubai, UAE";
export const HOURS_LABEL = "Daily 9:30 AM to 11:00 PM";

export const MAPS_URL = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(STORE_QUERY)}`;
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${encodeURIComponent(STORE_QUERY)}&t=&z=17&ie=UTF8&iwloc=&output=embed`;

export function buildRouteEmbedUrl(lat: number, lng: number): string {
  return `https://maps.google.com/maps?saddr=${lat},${lng}&daddr=${encodeURIComponent(STORE_QUERY)}&output=embed`;
}

export function buildRouteUrl(lat?: number, lng?: number): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(STORE_QUERY)}`;
  return lat !== undefined && lng !== undefined ? `${base}&origin=${lat},${lng}` : base;
}

export function buildWhatsAppUrl(message: string, number: string = WA_NUMBER): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export const WA = buildWhatsAppUrl(
  "Hello DoctorCloth Dubai, I would like to schedule a doorstep pickup."
);
