
import React from "react";
import { Separator } from "@/components/ui/separator";
import CustomerSection from "./CustomerSection";
import SellerField from "./SellerField";
import OrderObservationField from "./OrderObservationField";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderFooter from "./OrderFooter";
import CustomerConfirmationDialog from "@/components/shared/CustomerConfirmationDialog";

import type { Order, OrderItem } from "@/types/orders";
import type { Product, Customer } from "@/types/models";
import type { UseFormReturn } from "react-hook-form";
import type { OrderFormSchema } from "@/hooks/orders/useOrderForm";

interface OrderFormContentProps {
  form: UseFormReturn<OrderFormSchema>;
  customers: Customer[];
  products: Product[];
  items: OrderItem[];
  total: number;
  onAddItem: (item: Omit<OrderItem, "id">) => boolean;
  onRemoveItem: (index: number) => boolean | void;
  onUpdateItem: (index: number, updates: Partial<OrderItem>) => void;
  handleFormChange: () => void;
  onManualChange?: (isManual: boolean) => void;
  isManualClient?: boolean;
  order?: Order;
  isSubmitting: boolean;
  hideSubmitButtons?: boolean;
  customerConflict: {
    existing: { id: string; name: string; phone: string; address: string };
    new: { name: string; phone: string; address: string };
  } | null;
  resolveCustomerConflict: (choice: "existing" | "new" | "update") => void;
  clearCustomerConflict: () => void;
  isReceipt?: boolean;
}

const OrderFormContent: React.FC<OrderFormContentProps> = ({
  form,
  customers,
  products,
  items,
  total,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  handleFormChange,
  onManualChange = () => {},
  isManualClient = false,
  order,
  isSubmitting,
  hideSubmitButtons = false,
  customerConflict,
  resolveCustomerConflict,
  clearCustomerConflict,
  isReceipt = false
}) => {
  // Function to handle item removal that returns a boolean
  const handleRemoveItem = (index: number): boolean => {
    const result = onRemoveItem(index);
    handleFormChange();
    // Ensure we return a boolean value (default to true if result is undefined)
    return result === undefined ? true : !!result;
  };

  return (
    <>
      <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        {isReceipt && (
          <div className="mb-4 pb-3 border-b border-amber-200">
            <h3 className="text-amber-700 font-medium flex items-center gap-2">
              <span className="bg-amber-100 text-amber-700 px-2 py-1 rounded text-sm">RECIBO</span>
              {!order ? "Novo Recibo" : `Editar Recibo #${order.id.substring(0, 8)}`}
            </h3>
          </div>
        )}
        
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          onManualChange={onManualChange}
          isManualClient={isReceipt ? true : isManualClient}
          isReceipt={isReceipt}
        />

        <SellerField 
          form={form}
          onFormChange={handleFormChange}
        />

        <OrderObservationField 
          form={form} 
          onFormChange={handleFormChange} 
        />
      </div>

      {/* Horizontal separator between customer info and product section */}
      <Separator className={`my-4 ${isReceipt ? "bg-amber-200" : "bg-blue-200"}`} />

      <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
        <OrderItemSelector
          products={products}
          onAddItem={(newItem) => {
            onAddItem(newItem);
            handleFormChange();
            return true;
          }}
        />

        <OrderItemsList
          items={items}
          products={products}
          onRemoveItem={handleRemoveItem}
          onUpdateItem={(index, updatedFields) => {
            onUpdateItem(index, updatedFields);
            handleFormChange();
          }}
        />
      </div>

      {/* Only render the footer with buttons when hideSubmitButtons is false */}
      {!hideSubmitButtons && (
        <OrderFooter
          total={total}
          order={order}
          isSubmitting={isSubmitting}
          isReceipt={isReceipt}
        />
      )}

      {/* Customer Confirmation Dialog */}
      {customerConflict && !isReceipt && (
        <CustomerConfirmationDialog
          isOpen={!!customerConflict}
          onOpenChange={clearCustomerConflict}
          existingCustomer={customerConflict.existing}
          newCustomer={customerConflict.new}
          onConfirm={resolveCustomerConflict}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
};

export default OrderFormContent;
