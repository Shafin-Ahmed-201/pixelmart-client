export { cn } from "cn";

// Price after the creator's discount, rounded the way the server rounds it.
// Shared by product cards, the detail page, cart, checkout and the AI results
// so every surface shows the exact number Stripe charges.
export function discountedPrice(price: number, discountPercent: number): number {
  const discounted = discountPercent > 0 ? price * (1 - discountPercent / 100) : price;
  return Math.round(discounted * 100) / 100;
}
