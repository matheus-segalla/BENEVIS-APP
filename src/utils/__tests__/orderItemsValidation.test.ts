import { describe, it, expect } from "vitest";
import { validateOrderItems, consolidateItems } from "@/utils/orderItemsValidation";
import type { OrderItem } from "@/types/orders";

const makeItem = (overrides: Partial<OrderItem>): OrderItem => ({
  id: "1",
  order_id: "ord-1",
  product_id: "prod-1",
  quantity: 1,
  unit_price: 10,
  subtotal: 10,
  observation: "",
  ...overrides,
});

describe("orderItemsValidation (regra de balcão: produto + observação)", () => {
  it("permite o mesmo produto com observações distintas ou vazias", () => {
    const items = [
      makeItem({ product_id: "p1", observation: "6mm" }),
      makeItem({ product_id: "p1", observation: "8mm" }),
      makeItem({ product_id: "p1", observation: "" }),
      makeItem({ product_id: "p1", observation: "" }),
    ];

    const result = validateOrderItems(items);
    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("detecta duplicidade quando product_id e observação não-vazia são idênticos", () => {
    const items = [
      makeItem({ product_id: "p1", observation: "6mm" }),
      makeItem({ product_id: "p1", observation: " 6mm " }),
    ];

    const result = validateOrderItems(items);
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(1);
  });

  it("consolida itens duplicados preservando precisão monetária", () => {
    const items = [
      makeItem({ product_id: "p1", quantity: 1, unit_price: 19.99, subtotal: 19.99, observation: "6mm" }),
      makeItem({ product_id: "p1", quantity: 2, unit_price: 19.99, subtotal: 39.98, observation: "6mm" }),
    ];

    const consolidated = consolidateItems(items);
    expect(consolidated).toHaveLength(1);
    expect(consolidated[0].quantity).toBe(3);
    expect(consolidated[0].subtotal).toBe(59.97);
  });
});
