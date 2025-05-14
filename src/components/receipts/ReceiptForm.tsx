// Modifique o arquivo ReceiptForm.tsx para aceitar a propriedade fixedFooter
// e renderizar o footer de acordo com essa propriedade

import React, { useState, useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";

import ReceiptCompanyHeader from "./ReceiptCompanyHeader";
import ReceiptItemSelector from "./ReceiptItemSelector";
import ReceiptItemsList from "./ReceiptItemsList";
import ReceiptFooter from "./ReceiptFooter";
import { useData } from "@/context/DataContext";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import type { Receipt, ReceiptItem } from "@/types/receipts";

// Define the schema for the form
const formSchema = z.object({
  customer_name: z.string().min(2, {
    message: "O nome do cliente deve ter pelo menos 2 caracteres.",
  }).max(50, {
    message: "O nome do cliente não pode ter mais de 50 caracteres.",
  }).optional(),
  customer_email: z.string().email({
    message: "Por favor, insira um email válido.",
  }).optional(),
  customer_phone: z.string().optional(),
  customer_address: z.string().optional(),
  observation: z.string().optional(),
});

type ReceiptFormValues = z.infer<typeof formSchema>;

type ReceiptFormProps = {
  receipt?: Receipt;
  onSubmit: (formData: any, items: ReceiptItem[]) => void;
  isSubmitting?: boolean;
  fixedFooter?: boolean; // Nova propriedade
};

const ReceiptForm = ({ receipt, onSubmit, isSubmitting = false, fixedFooter = false }: ReceiptFormProps) => {
  const { products } = useData();
  const [discount, setDiscount] = useState(receipt?.discount || 0);
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems(receipt?.items || []);
  
  const form = useForm<ReceiptFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      customer_name: receipt?.customer?.name || "",
      customer_email: receipt?.customer?.email || "",
      customer_phone: receipt?.customer?.phone || "",
      customer_address: receipt?.customer?.address || "",
      observation: receipt?.observation || "",
    },
    mode: "onChange",
  });
  
  useEffect(() => {
    // Update form values when the receipt prop changes
    if (receipt) {
      form.reset({
        customer_name: receipt.customer?.name || "",
        customer_email: receipt.customer?.email || "",
        customer_phone: receipt.customer?.phone || "",
        customer_address: receipt.customer?.address || "",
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

  const handleAddItem = (productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      const newItem: Omit<ReceiptItem, "id" | "receipt_id"> = {
        product_id: product.id,
        quantity: 1,
        unit_price: product.price,
        subtotal: product.price,
      };
      addItem(newItem);
    }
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
          <ReceiptCompanyHeader />
          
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
