/**
 * Money utilities for Xtreme Shoes (INR - Indian Rupees)
 * All monetary amounts in database are stored in integer paise (1 INR = 100 paise)
 */

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function toPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function fromPaise(paise: number): number {
  return paise / 100;
}

export function calculateDiscountPercentage(compareAtPaise: number | null | undefined, basePricePaise: number): number {
  if (!compareAtPaise || compareAtPaise <= basePricePaise) return 0;
  return Math.round(((compareAtPaise - basePricePaise) / compareAtPaise) * 100);
}
