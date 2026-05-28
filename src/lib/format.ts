export function formatCents(cents: number): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function parseToCents(value: string): number {
  return Math.round(parseFloat(value) * 100);
}
