
import { useMemo } from "react";
import type { Sale } from "./useSalesData";
import type { Order } from "@/types/orders";
import type { Receipt } from "@/types/receipts";

interface SellerMetrics {
  seller: string;
  salesValue: number;
  ordersValue: number;
  receiptsValue: number;
  total: number;
}

export const useSellerCombinedPerformance = (
  sales: Sale[], 
  orders: Order[], 
  receipts: Receipt[]
) => {
  // Generate combined performance data for sellers across sales, orders, and receipts
  const sellerCombinedData = useMemo(() => {
    // Create a map to aggregate data by seller
    const sellerMap = new Map<string, SellerMetrics>();
    
    // Add sales data
    sales.forEach(sale => {
      const seller = sale.seller;
      const existingData = sellerMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existingData.salesValue += sale.amount;
      existingData.total += sale.amount;
      sellerMap.set(seller, existingData);
    });
    
    // Add orders data - handle the case where seller might not exist in the Order type
    orders.forEach(order => {
      // Order type might not have seller property, so provide a default or extract from another field
      const seller = (order as any).seller || "Não informado";
      
      const existingData = sellerMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existingData.ordersValue += order.total;
      existingData.total += order.total;
      sellerMap.set(seller, existingData);
    });
    
    // Process receipts data using the seller field instead of client_name
    receipts.forEach(receipt => {
      // Use receipt.seller or "Não informado" if not available
      const seller = receipt.seller || "Não informado";
      const existingData = sellerMap.get(seller) || {
        seller,
        salesValue: 0,
        ordersValue: 0,
        receiptsValue: 0,
        total: 0
      };
      
      existingData.receiptsValue += receipt.total;
      existingData.total += receipt.total;
      sellerMap.set(seller, existingData);
    });
    
    // Convert map to array and format data for chart
    const chartData = Array.from(sellerMap.values()).map(data => ({
      seller: data.seller === "Não informado" ? data.seller : data.seller.charAt(0).toUpperCase() + data.seller.slice(1),
      vendas: data.salesValue,
      pedidos: data.ordersValue,
      recibos: data.receiptsValue,
      total: data.total
    }));
    
    // Sort by total value
    return chartData.sort((a, b) => b.total - a.total);
  }, [sales, orders, receipts]);

  return sellerCombinedData;
};
