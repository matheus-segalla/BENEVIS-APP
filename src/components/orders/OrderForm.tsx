
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Order, OrderItem } from "@/types/orders";
import OrderItemSelector from "./OrderItemSelector";
import OrderItemsList from "./OrderItemsList";
import OrderFooter from "./OrderFooter";
import { useOrderItems } from "@/hooks/orders/useOrderItems";
import { useOrderSubmit } from "@/hooks/orders/useOrderSubmit";
import CustomerSection from "./CustomerSection";
import { useCustomers } from "@/hooks/useCustomers";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { ClipboardEdit } from "lucide-react";
import { toast } from "sonner";

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
  observation: z.string().optional(),
});

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  hideSubmitButtons?: boolean;
  discount?: number;
  onTotalChange?: (total: number) => void;
  editMode?: boolean;
  // Add new props for external item management
  items?: OrderItem[];
  addItem?: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem?: (index: number) => boolean;
  updateItem?: (index: number, updates: Partial<OrderItem>) => void;
  hideItemsSection?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient = false,
  hideSubmitButtons = false,
  discount = 0,
  onTotalChange,
  editMode = false,
  // Add new props for external item management with defaults
  items: externalItems,
  addItem: externalAddItem,
  removeItem: externalRemoveItem,
  updateItem: externalUpdateItem,
  hideItemsSection = false
}) => {
  const { customers, products, addOrder, updateOrder, fetchCustomers } = useData();
  const [localDiscount, setLocalDiscount] = useState(discount);

  // Use external item management if provided, otherwise use internal
  const usingExternalItems = externalItems !== undefined && 
                           externalAddItem !== undefined && 
                           externalRemoveItem !== undefined && 
                           externalUpdateItem !== undefined;
  
  // Use our custom hooks for internal state if external is not provided
  const { 
    items: internalItems, 
    total: internalTotal, 
    addItem: internalAddItem, 
    removeItem: internalRemoveItem, 
    updateItem: internalUpdateItem, 
    resetItems, 
    setItems 
  } = useOrderItems(order?.items || []);

  // Use the appropriate items and functions based on props
  const items = usingExternalItems ? externalItems : internalItems;
  const total = usingExternalItems ? items.reduce((sum, item) => sum + item.subtotal, 0) : internalTotal;
  const addItem = usingExternalItems ? externalAddItem : internalAddItem;
  const removeItem = usingExternalItems ? externalRemoveItem : internalRemoveItem;
  const updateItem = usingExternalItems ? externalUpdateItem : internalUpdateItem;

  const { isSubmitting, submitOrder } = useOrderSubmit({ addOrder, updateOrder });

  // Update parent component with the current total when it changes
  useEffect(() => {
    if (onTotalChange) {
      onTotalChange(total);
    }
  }, [total, onTotalChange]);

  // Update local discount when prop changes
  useEffect(() => {
    setLocalDiscount(discount);
  }, [discount]);

  // Reset items when order changes
  useEffect(() => {
    if (order?.items && !usingExternalItems) {
      console.log("Resetting order items for editing:", order.items);
      resetItems(order.items);
    }
  }, [order, resetItems, usingExternalItems]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
      observation: order?.observation || "",
    },
  });

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const handleDiscountChange = (value: number) => {
    setLocalDiscount(value);
    handleFormChange();
  };
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      console.log("Submitting order with items:", items);
      const finalTotal = total - localDiscount;
      
      const success = await submitOrder(
        {
          customer_name: values.customer_name,
          customer_phone: values.customer_phone,
          customer_address: values.customer_address,
          order_date: values.order_date,
          observation: values.observation,
        },
        items,
        finalTotal,
        localDiscount > 0 ? { ...order, discount: localDiscount } : order,
        isManualClient,
        fetchCustomers
      );

      if (success) {
        toast.success(order ? "Pedido atualizado" : "Pedido criado");
        if (!usingExternalItems) {
          resetItems([]);
        }
        setLocalDiscount(0);
        setFormDirty?.(false);
        if (onSubmitSuccess) {
          onSubmitSuccess();
        }
      }
    } catch (error) {
      console.error("Erro ao salvar pedido:", error);
      toast.error("Ocorreu um erro ao salvar o pedido");
    }
  };

  // Function to handle item removal that returns a boolean and notifies parent about changes
  const handleRemoveItem = (index: number): boolean => {
    const result = removeItem(index);
    handleFormChange();
    return result;
  };

  // Function to handle item updates and notify parent about changes
  const handleUpdateItem = (index: number, updates: any) => {
    console.log("Updating item at index", index, "with", updates);
    updateItem(index, updates);
    handleFormChange();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" id="order-form">
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <CustomerSection
            form={form}
            customers={customers}
            onFormChange={handleFormChange}
            onManualChange={() => {}} // We're now handling this at dialog level
            isManualClient={isManualClient}
          />

          {/* Add Observation field directly after customer details with reduced spacing */}
          <FormField
            control={form.control}
            name="observation"
            render={({ field }) => (
              <FormItem className="mt-3">
                <FormLabel className="flex items-center gap-1 text-blue-700">
                  <ClipboardEdit className="h-4 w-4" />
                  <span>Observações</span>
                </FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Observações do pedido"
                    className="resize-none h-9 py-1 min-h-0 border-2 border-blue-100 focus-visible:ring-blue-500"
                    rows={1}
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handleFormChange();
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Horizontal separator between customer info and product section */}
        <Separator className="my-4 bg-blue-200" />

        {!hideItemsSection && (
          <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <OrderItemSelector
              products={products}
              onAddItem={(newItem) => {
                addItem(newItem);
                handleFormChange();
                return true;
              }}
            />
          </div>
        )}

        {/* Always show the OrderItemsList regardless of hideItemsSection */}
        <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={handleRemoveItem}
            onUpdateItem={handleUpdateItem}
            isEditable={true}
          />
        </div>

        {/* Only render the footer with buttons when hideSubmitButtons is false */}
        {!hideSubmitButtons && (
          <OrderFooter
            total={total}
            order={order}
            isSubmitting={isSubmitting}
            discount={localDiscount}
            onDiscountChange={handleDiscountChange}
          />
        )}
      </form>
    </Form>
  );
};

export default OrderForm;
