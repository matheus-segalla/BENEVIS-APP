
import { useMemo } from "react";
import type { Product } from "@/types/models";
import type { Order } from "@/types/orders";

export const useProductMetrics = (products: Product[], orders: Order[]) => {
  return useMemo(() => {
    // Map to track product sales quantities
    const productSales = new Map<string, number>();
    
    // Process orders to get product quantities
    orders.forEach(order => {
      if (order.items) {
        order.items.forEach(item => {
          const currentQuantity = productSales.get(item.product_id) || 0;
          productSales.set(item.product_id, currentQuantity + item.quantity);
        });
      }
    });

    // Get top 5 most sold products
    const topProducts = products
      .filter(product => productSales.has(product.id))
      .map(product => ({
        id: product.id,
        name: product.name,
        quantity: productSales.get(product.id) || 0,
        price: product.price,
        total: product.price * (productSales.get(product.id) || 0)
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Simulate low stock products (in a real app, this would come from inventory data)
    // For now, we'll just consider the least sold products as potentially low stock
    const lowStockProducts = products
      .map(product => ({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: productSales.get(product.id) || 0
      }))
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 5);

    // Group products by category
    const productsByCategory = products.reduce((acc, product) => {
      const category = acc.find(cat => cat.name === product.category);
      if (category) {
        category.count += 1;
        category.value += product.price;
      } else {
        acc.push({
          name: product.category,
          count: 1,
          value: product.price
        });
      }
      return acc;
    }, [] as Array<{ name: string; count: number; value: number }>);

    return { topProducts, lowStockProducts, productsByCategory };
  }, [products, orders]);
};
