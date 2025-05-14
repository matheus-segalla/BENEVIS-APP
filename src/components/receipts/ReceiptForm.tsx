
import React, { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { format } from "date-fns";

import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import ReceiptItemSelector from "./ReceiptItemSelector";
import ReceiptItemsList from "./ReceiptItemsList";
import ReceiptFooter from "./ReceiptFooter";
import { useData } from "@/context/DataContext";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import type { Receipt, ReceiptItem } from "@/types/receipts";

// Define the schema for the form
const formSchema = z.object({
  client_name: z.string().min(2, {
    message: "O nome do cliente deve ter pelo menos 2 caracteres.",
  }).max(50, {
    message: "O nome do cliente não pode ter mais de 50 caracteres.",
  }).optional(),
  client_email: z.string().email({
    message: "Por favor, insira um email válido.",
  }).optional(),
  client_phone: z.string().optional(),
  client_address: z.string().optional(),
  observation: z.string().optional(),
});

type ReceiptFormValues = z.infer<typeof formSchema>;

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting?: boolean;
  fixedFooter?: boolean;
};

const ReceiptForm = ({ receipt, onSubmit, isSubmitting = false, fixedFooter = false }: ReceiptFormProps) => {
  const { products } = useData();
  const [discount, setDiscount] = useState(receipt?.discount || 0);
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems(receipt?.items || []);
  
  const form = useForm<ReceiptFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      client_name: receipt?.client_name || "",
      client_email: "", // Not in Receipt type but in form schema
      client_phone: receipt?.client_phone || "",
      client_address: receipt?.client_address || "",
      observation: receipt?.observation || "",
    },
    mode: "onChange",
  });
  
  useEffect(() => {
    // Update form values when the receipt prop changes
    if (receipt) {
      form.reset({
        client_name: receipt.client_name || "",
        client_email: "", // Not in Receipt type but in form schema
        client_phone: receipt.client_phone || "",
        client_address: receipt.client_address || "",
        observation: receipt.observation || "",
      });
      setDiscount(receipt.discount || 0);
      resetItems(receipt.items || []);
    }
  }, [receipt, form, resetItems]);
  
  const handleSubmit = async (values: any) => {
    const formData = {
      ...values,
      discount: discount,
      total: total - discount,
      receipt_date: receipt?.receipt_date || new Date(),
    };
    
    await onSubmit(formData, items);
  };

  // Modified to match the expected type signature
  const handleAddItem = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      const newItem: Omit<ReceiptItem, "id" | "receipt_id"> = {
        product_id: product.id,
        quantity: 1,
        unit_price: product.price,
        subtotal: product.price,
      };
      return addItem(newItem);
    }
    return false;
  };
  
  const handleRemoveItem = (index: number) => {
    removeItem(index);
  };
  
  const handleUpdateItem = (index: number, updatedFields: Partial<ReceiptItem>) => {
    updateItem(index, updatedFields);
  };
  
  const handleDiscountChange = (value: number) => {
    setDiscount(value);
  };
  
  const calculatedTotal = total - discount;

  // Format current date for header
  const formattedDate = format(receipt?.receipt_date || new Date(), "dd/MM/yyyy");
  
  // Componente do footer
  const footerComponent = (
    <ReceiptFooter
      total={total}
      receipt={receipt}
      isSubmitting={isSubmitting}
      discount={discount}
      onDiscountChange={handleDiscountChange}
    />
  );
  
  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Company Header */}
          <ReceiptCompanyHeader formattedDate={formattedDate} />
          
          {/* Receipt Items */}
          <div className="space-y-4">
            <ReceiptItemSelector
              onAddItem={handleAddItem}
              products={products}
            />
            
            <ReceiptItemsList
              items={items}
              products={products}
              onRemoveItem={handleRemoveItem}
              onUpdateItem={handleUpdateItem}
            />
          </div>
          
          {/* Footer - renderizado condicionalmente com base na prop fixedFooter */}
          {!fixedFooter && footerComponent}
        </form>
      </Form>
      
      {/* Footer fixo quando fixedFooter=true */}
      {fixedFooter && (
        <div className="sticky bottom-0 border-t p-4 bg-gradient-to-r from-receipt-50 to-orange-100 shadow-inner mt-6">
          {footerComponent}
        </div>
      )}
    </>
  );
};

export default ReceiptForm;
