export type Testimonial = {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
};

const KEY = "doctorcloth_testimonials";

export function getStoredTestimonials(): Testimonial[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addTestimonial(input: Omit<Testimonial, "id">): Testimonial {
  const t: Testimonial = { ...input, id: `T-${Date.now()}` };
  const next = [t, ...getStoredTestimonials()].slice(0, 20);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return t;
}
