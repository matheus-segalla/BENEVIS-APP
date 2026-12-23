/**
 * Utilitários puros para cálculos monetários e quantidades fracionadas de PDV.
 * Evita erros de ponto flutuante (IEEE-754) arredondando valores monetários
 * em centavos inteiros.
 */

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  // Evita erro IEEE-754 em meios centavos (ex: 0.25 * 18.90 = 4.725 -> 4.73, igual ao ROUND do Postgres)
  return Math.round(Number((value * 100).toPrecision(12))) / 100;
}

export function roundQuantity(value: number, maxDecimals = 3): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** maxDecimals;
  return Math.round(Number((value * factor).toPrecision(12))) / factor;
}

export function calculateItemSubtotal(quantity: number, unitPrice: number): number {
  const safeQty = Number.isFinite(Number(quantity)) ? Number(quantity) : 0;
  const safePrice = Number.isFinite(Number(unitPrice)) ? Number(unitPrice) : 0;
  return roundCurrency(safeQty * safePrice);
}

export function sumCurrency(values: number[]): number {
  const totalInCents = values.reduce((acc, value) => {
    const safeValue = Number.isFinite(Number(value)) ? Number(value) : 0;
    return acc + Math.round((safeValue + Number.EPSILON) * 100);
  }, 0);

  return totalInCents / 100;
}

export function calculateDiscountedTotal(subtotal: number, discount = 0): number {
  const safeSubtotal = roundCurrency(Number(subtotal) || 0);
  const safeDiscount = Math.max(0, roundCurrency(Number(discount) || 0));
  return Math.max(0, roundCurrency(safeSubtotal - safeDiscount));
}

export function parseDecimalInput(raw: string, maxDecimals = 3): number {
  const normalized = raw.replace(",", ".").trim();
  if (!normalized) return 0;
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return roundQuantity(parsed, maxDecimals);
}
