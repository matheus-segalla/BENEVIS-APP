
import React from "react";
import { UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { ClipboardEdit, User } from "lucide-react";
import CustomerSection from "../CustomerSection";
import { Separator } from "@/components/ui/separator";
import { useData } from "@/context/DataContext";
import SellerSelect, { SellerType } from "@/components/shared/SellerSelect";
import { Card } from "@/components/ui/card";

type CustomerFormSectionProps = {
  form: UseFormReturn<any>;
  onFormChange: () => void;
  isManualClient: boolean;
  customers?: any[]; // Keep for backwards compatibility but don't use it
};

const CustomerFormSection: React.FC<CustomerFormSectionProps> = ({
  form,
  onFormChange,
  isManualClient
}) => {
  const { customers } = useData(); // Get customers from the data context

  return (
    <>
      <Card className="p-4 shadow-md border-blue-100 hover:shadow-lg transition-shadow">
        <CustomerSection
          form={form}
          customers={customers}
          onFormChange={onFormChange}
          onManualChange={() => {}} // Handled at dialog level
          isManualClient={isManualClient}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Add Seller Select field after customer details but before observations */}
          <FormField
            control={form.control}
            name="seller"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1 text-blue-700">
                  <User className="h-4 w-4" />
                  <span>Vendedor</span>
                </FormLabel>
                <FormControl>
                  <SellerSelect
                    value={field.value as SellerType}
                    onChange={(value) => {
                      console.log("CustomerFormSection: Seller selecionado:", value);
                      
                      // Use both field.onChange and form.setValue to ensure synchronization
                      field.onChange(value);
                      form.setValue('seller', value);
                      
                      // Force form validation to clear any errors
                      form.clearErrors('seller');
                      
                      console.log("CustomerFormSection: Valor do seller no formulário:", form.getValues('seller'));
                      
                      onFormChange();
                    }}
                    className="mt-0 border-2 border-blue-100 focus:ring-blue-500"
                  />
                </FormControl>
              </FormItem>
            )}
          />
          
          {/* Observation field now takes the other half of the grid in desktop */}
          <FormField
            control={form.control}
            name="observation"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center gap-1 text-blue-700">
                  <ClipboardEdit className="h-4 w-4" />
                  <span>Observações</span>
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Observações do pedido"
                    className="resize-none h-10 py-1 min-h-0 border-2 border-blue-100 focus-visible:ring-blue-500"
                    rows={1}
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      onFormChange();
                    }}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </Card>
    </>
  );
};

export default CustomerFormSection;
