import { describe, it, expect } from "vitest";
import {
  roundCurrency,
  roundQuantity,
  calculateItemSubtotal,
  sumCurrency,
  calculateDiscountedTotal,
  parseDecimalInput,
} from "@/lib/money";

describe("money utilities (PDV precision)", () => {
  it("elimina erros clássicos de ponto flutuante IEEE-754", () => {
    expect(roundCurrency(0.1 + 0.2)).toBe(0.3);
    expect(sumCurrency([0.1, 0.2])).toBe(0.3);
    expect(calculateItemSubtotal(3, 19.99)).toBe(59.97);
    expect(calculateItemSubtotal(0.25, 18.9)).toBe(4.73);
    expect(calculateItemSubtotal(0.125, 80)).toBe(10);
  });

  it("suporta quantidades fracionadas com até 3 casas decimais", () => {
    expect(roundQuantity(0.125)).toBe(0.125);
    expect(roundQuantity(1.23456)).toBe(1.235);
    expect(parseDecimalInput("0,250")).toBe(0.25);
    expect(parseDecimalInput("2.375")).toBe(2.375);
    expect(parseDecimalInput("")).toBe(0);
    expect(parseDecimalInput("-5")).toBe(0);
  });

  it("nunca permite total negativo após desconto", () => {
    expect(calculateDiscountedTotal(100, 15.5)).toBe(84.5);
    expect(calculateDiscountedTotal(50, 120)).toBe(0);
    expect(calculateDiscountedTotal(50, -10)).toBe(50);
  });

  it("trata NaN e Infinity com segurança", () => {
    expect(roundCurrency(Number.NaN)).toBe(0);
    expect(roundCurrency(Number.POSITIVE_INFINITY)).toBe(0);
    expect(sumCurrency([10.1, Number.NaN, 20.2])).toBe(30.3);
  });
});
