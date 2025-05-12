
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form } from "@/components/ui/form";
import { useData } from "@/context/DataContext";
import type { Receipt } from "@/types/receipts";
import OrderItemSelector from "../orders/OrderItemSelector"; // Reutilizando componente existente
import OrderItemsList from "../orders/OrderItemsList"; // Reutilizando componente existente
import ReceiptFooter from "./ReceiptFooter";
import { useReceiptItems } from "@/hooks/receipts/useReceiptItems";
import { useReceiptSubmit } from "@/hooks/receipts/useReceiptSubmit";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { ClipboardEdit } from "lucide-react";
import ReceiptClientSection from "./ReceiptClientSection";

const formSchema = z.object({
  client_name: z.string().optional(),
  client_phone: z.string().optional(),
  client_address: z.string().optional(),
  receipt_date: z.date(),
  observation: z.string().optional(),
});

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmitSuccess?: () => void;
  setFormDirty?: (dirty: boolean) => void;
  isProcessingAction?: boolean;
  hideSubmitButtons?: boolean;
};

const ReceiptForm: React.FC<ReceiptFormProps> = ({
  receipt,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  hideSubmitButtons = false
}) => {
  const { products, addReceipt, updateReceipt } = useData();

  // Use our custom hooks
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems(receipt?.items || []);
  const { isSubmitting, submitReceipt } = useReceiptSubmit({ addReceipt, updateReceipt });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      client_name: receipt?.client_name || "",
      client_phone: receipt?.client_phone || "",
      client_address: receipt?.client_address || "",
      receipt_date: receipt?.receipt_date ? new Date(receipt.receipt_date) : new Date(),
      observation: receipt?.observation || "",
    },
  });

  useEffect(() => {
    if (receipt?.items) {
      resetItems(receipt.items);
    }
  }, [receipt]);

  const handleFormChange = () => {
    setFormDirty?.(true);
  };
  
  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const success = await submitReceipt(
      {
        client_name: values.client_name,
        client_phone: values.client_phone,
        client_address: values.client_address,
        receipt_date: values.receipt_date,
        observation: values.observation,
      },
      items,
      total,
      receipt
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" id="receipt-form">
        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <ReceiptClientSection
            form={form}
            onFormChange={handleFormChange}
          />

          {/* Add Observation field directly after client details with reduced spacing */}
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
                    placeholder="Observações do recibo"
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

        {/* Horizontal separator between client info and product section */}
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
          <ReceiptFooter
            total={total}
            receipt={receipt}
            isSubmitting={isSubmitting}
          />
        )}
      </form>
    </Form>
  );
};

export default ReceiptForm;
