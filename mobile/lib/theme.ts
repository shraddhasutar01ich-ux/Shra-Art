export const COLORS = {
  creamBg: "#FFF9F5",
  creamSoft: "#FDF2EB",
  blush50: "#FFF5F8",
  blush100: "#FCE8EE",
  blush200: "#F8D7E0",
  blush400: "#E89AB0",
  roseAccent: "#C96B84",
  berryDeep: "#8B3A52",
  lavender100: "#F2ECFA",
  lavender200: "#E2D4F4",
  lavender400: "#A581D6",
  roseGold: "#B76E79",
  ink: "#2E2226",
  inkSecondary: "#635057",
  inkMuted: "#96838A",
  white: "#FFFFFF",
  success: "#1E7F53",
  error: "#C0394D",
};

export function formatINR(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (!Number.isFinite(num)) return "₹0";
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export function effectivePrice(price: number, discountPrice: number | null): number {
  if (discountPrice !== null && discountPrice > 0 && discountPrice < price) {
    return discountPrice;
  }
  return price;
}
