
import React from "react";
import { Separator } from "@/components/ui/separator";
import CustomerSection from "./CustomerSection";
import SellerField from "./SellerField";
import OrderObservationField from "./OrderObservationField";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderFooter from "./OrderFooter";
import CustomerConfirmationDialog from "@/components/shared/CustomerConfirmationDialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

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
  isReceipt?: boolean;
  order?: Order;
  isSubmitting: boolean;
  hideSubmitButtons?: boolean;
  customerConflict: {
    existing: { id: string; name: string; phone: string; address: string };
    new: { name: string; phone: string; address: string };
  } | null;
  resolveCustomerConflict: (choice: "existing" | "new" | "update") => void;
  clearCustomerConflict: () => void;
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
  isReceipt = false,
  order,
  isSubmitting,
  hideSubmitButtons = false,
  customerConflict,
  resolveCustomerConflict,
  clearCustomerConflict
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
          <Alert className="mb-4 bg-amber-50 border-amber-200">
            <InfoIcon className="h-4 w-4 text-amber-500" />
            <AlertDescription className="text-amber-700">
              Você está criando um recibo. Os dados do cliente são opcionais e não serão salvos no banco de dados de clientes.
            </AlertDescription>
          </Alert>
        )}
        
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          onManualChange={onManualChange}
          isManualClient={isManualClient || isReceipt}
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
      <Separator className="my-4 bg-blue-200" />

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
      {customerConflict && (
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
