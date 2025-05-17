import React, { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { OrderFormInputs, useOrderFormLogic } from "./form/useOrderFormLogic";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";
import CustomerFormSection from "./form/CustomerFormSection";
import { useData } from "@/context/DataContext";
import OrderItemsList from "./OrderItemsList";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Order, OrderItem } from "@/types/orders";

type OrderFormProps = {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  hideSubmitButtons?: boolean;
  discount?: number;
  onTotalChange?: (total: number) => void;
  editMode?: boolean;
  // Props for item management
  items: OrderItem[];
  addItem: (item: Omit<OrderItem, "id" | "order_id">) => boolean;
  removeItem: (index: number) => boolean;
  updateItem: (index: number, updates: Partial<OrderItem>) => boolean;
  hideItemsSection?: boolean;
};

const OrderForm: React.FC<OrderFormProps> = ({
  order,
  onSubmitSuccess,
  setFormDirty,
  isProcessingAction,
  isManualClient,
  hideSubmitButtons = false,
  discount = 0,
  onTotalChange,
  editMode = false,
  // Item management props
  items,
  addItem,
  removeItem,
  updateItem,
  hideItemsSection = false
}) => {
  const { customers } = useData();
  
  const {
    form,
    isSubmitting,
    total,
    localDiscount,
    handleFormChange,
    handleDiscountChange,
    onSubmit
  } = useOrderFormLogic(
    items,
    discount,
    isManualClient,
    order,
    onSubmitSuccess,
    setFormDirty,
    onTotalChange
  );
  
  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === '-' || event.key === '+') {
      event.preventDefault();
    }
  }, []);

  return (
    <Form {...form}>
      <form id="order-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <CustomerFormSection
          form={form}
          customers={customers}
          onFormChange={handleFormChange}
          isManualClient={isManualClient}
        />

        {!hideItemsSection && (
          <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold text-blue-700">
                Itens do Pedido
              </h4>
              <Badge variant="outline">
                Total:{" "}
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(total)}
              </Badge>
            </div>

            <OrderItemsList
              items={items}
              products={customers} // products is undefined
              onRemoveItem={removeItem}
              onUpdateItem={updateItem}
              addItem={addItem}
            />
          </div>
        )}

        <div className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <FormField
                control={form.control}
                name="order_date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className="text-blue-700">Data do Pedido</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: ptBR })
                            ) : (
                              <span>Selecione a data</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          locale={ptBR}
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date()
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div>
              <FormField
                control={form.control}
                name="discount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-blue-700">Desconto</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={localDiscount.toString()}
                        onChange={(e) => {
                          const value = e.target.value;
                          const parsedValue = parseFloat(value);
                          if (!isNaN(parsedValue) && parsedValue >= 0) {
                            handleDiscountChange(parsedValue);
                          } else if (value === "") {
                            handleDiscountChange(0);
                          }
                        }}
                        onKeyDown={handleKeyDown}
                        className="border-2 border-blue-100 focus-visible:ring-blue-500 shadow-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        {!hideSubmitButtons && (
          <div className="flex justify-end gap-2">
            {editMode && (
              <Button type="button" variant="secondary" onClick={() => setFormDirty(true)}>
                Restaurar
              </Button>
            )}
            <Button
              type="submit"
              disabled={isProcessingAction || isSubmitting}
            >
              {isSubmitting
                ? "Salvando..."
                : order
                  ? "Atualizar Pedido"
                  : "Criar Pedido"}
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
};

export default OrderForm;
