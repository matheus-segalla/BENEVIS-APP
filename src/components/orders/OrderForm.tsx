
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";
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
import { ClipboardEdit, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CustomerConfirmationDialog from "@/components/shared/CustomerConfirmationDialog";

const formSchema = z.object({
  customer_name: z.string().min(1, "Nome do cliente é obrigatório"),
  customer_phone: z.string().min(1, "Telefone do cliente é obrigatório"),
  customer_address: z.string().min(1, "Endereço do cliente é obrigatório"),
  order_date: z.date(),
  observation: z.string().optional(),
  seller: z.string().optional(),
});

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  isManualClient?: boolean;
  hideSubmitButtons?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient = false,
  hideSubmitButtons = false
}) => {
  const { customers, products, addOrder, updateOrder, fetchCustomers } = useData();

  // Use our custom hooks
  const { items, total, addItem, removeItem, updateItem, resetItems } = useOrderItems(order?.items || []);
  const { 
    isSubmitting, 
    submitOrder, 
    customerConflict, 
    resolveCustomerConflict, 
    clearCustomerConflict 
  } = useOrderSubmit({ addOrder, updateOrder });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: order?.customer?.name || "",
      customer_phone: order?.customer?.phone || "",
      customer_address: order?.customer?.address || "",
      order_date: order?.order_date ? new Date(order.order_date) : new Date(),
      observation: order?.observation || "",
      seller: order?.seller || "none",
    },
  });

  useEffect(() => {
    if (order?.items) {
      resetItems(order.items);
    }
  }, [order]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const success = await submitOrder(
      {
        customer_name: values.customer_name,
        customer_phone: values.customer_phone,
        customer_address: values.customer_address,
        order_date: values.order_date,
        observation: values.observation,
        seller: values.seller,
      },
      items,
      total,
      order,
      isManualClient,
      fetchCustomers
    );

    if (success) {
      resetItems([]);
      setFormDirty?.(false);
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    }
  };

  // Function to handle item removal that returns a boolean
  const handleRemoveItem = (index: number): boolean => {
    removeItem(index);
    handleFormChange();
    return true;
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

          {/* Add Seller field */}
          <FormField
            control={form.control}
            name="seller"
            render={({ field }) => (
              <FormItem className="mt-3">
                <FormLabel className="flex items-center gap-1 text-blue-700">
                  <Users className="h-4 w-4" />
                  <span>Vendedor</span>
                </FormLabel>
                <FormControl>
                  <Select 
                    value={field.value || "none"} 
                    onValueChange={(value) => {
                      field.onChange(value);
                      handleFormChange();
                    }}
                  >
                    <SelectTrigger className="w-full border-2 border-blue-100 focus-visible:ring-blue-500">
                      <SelectValue placeholder="Selecionar vendedor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem vendedor</SelectItem>
                      <SelectItem value="matheus">Matheus</SelectItem>
                      <SelectItem value="marcos">Marcos</SelectItem>
                      <SelectItem value="vinicius">Vinicius</SelectItem>
                      <SelectItem value="alexandre">Alexandre</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
              </FormItem>
            )}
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

        <div className="space-y-4 bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <OrderItemSelector
            products={products}
            onAddItem={(newItem) => {
              addItem(newItem);
              handleFormChange();
              return true;
            }}
          />

          <OrderItemsList
            items={items}
            products={products}
            onRemoveItem={handleRemoveItem}
            onUpdateItem={(index, updatedFields) => {
              updateItem(index, updatedFields);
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
          />
        )}
      </form>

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
    </Form>
  );
};

export default OrderForm;
