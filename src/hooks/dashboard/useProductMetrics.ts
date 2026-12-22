
import { useMemo } from "react";
import type { Product } from "@/types/models";
import type { Order } from "@/types/orders";
import { calculateItemSubtotal, roundCurrency, roundQuantity } from "@/lib/money";

export const useProductMetrics = (products: Product[], orders: Order[]) => {
  return useMemo(() => {
    const productSalesQty = new Map<string, number>();
    const productSalesRevenue = new Map<string, number>();

    // Process orders using historical item subtotals instead of current catalog price
    orders.forEach((order) => {
      if (order.items) {
        order.items.forEach((item) => {
          const currentQty = productSalesQty.get(item.product_id) || 0;
          const itemRevenue =
            typeof item.subtotal === "number"
              ? item.subtotal
              : calculateItemSubtotal(item.quantity, item.unit_price);
          const currentRevenue = productSalesRevenue.get(item.product_id) || 0;

          productSalesQty.set(item.product_id, roundQuantity(currentQty + Number(item.quantity || 0)));
          productSalesRevenue.set(item.product_id, roundCurrency(currentRevenue + itemRevenue));
        });
      }
    });

    // Get top 5 most sold products
    const topProducts = products
      .filter((product) => productSalesQty.has(product.id))
      .map((product) => ({
        id: product.id,
        name: product.name,
        quantity: productSalesQty.get(product.id) || 0,
        price: product.price,
        total: productSalesRevenue.get(product.id) || 0,
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Controle de estoque ainda não existe na tabela products: não simular alertas falsos
    const lowStockProducts: Array<{ id: string; name: string; price: number; quantity: number }> = [];

    // Group products by category
    const productsByCategory = products.reduce((acc, product) => {
      const category = acc.find((cat) => cat.name === product.category);
      if (category) {
        category.count += 1;
        category.value = roundCurrency(category.value + product.price);
      } else {
        acc.push({
          name: product.category,
          count: 1,
          value: roundCurrency(product.price),
        });
      }
      return acc;
    }, [] as Array<{ name: string; count: number; value: number }>);

    return { topProducts, lowStockProducts, productsByCategory };
  }, [products, orders]);
};
