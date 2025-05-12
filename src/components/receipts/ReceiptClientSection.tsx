
import React from "react";
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CalendarIcon, User, Phone, MapPin } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

type ReceiptClientSectionProps = {
  form: any;
  onFormChange: () => void;
};

const ReceiptClientSection: React.FC<ReceiptClientSectionProps> = ({ 
  form,
  onFormChange
}) => {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Nome do Cliente (Opcional) */}
      <FormField
        control={form.control}
        name="client_name"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center gap-1 text-blue-700">
              <User className="h-4 w-4" />
              <span>Nome do Cliente (Opcional)</span>
            </FormLabel>
            <FormControl>
              <Input 
                placeholder="Nome do cliente"
                className="border-2 border-blue-100 focus-visible:ring-blue-500"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onFormChange();
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Telefone do Cliente (Opcional) */}
      <FormField
        control={form.control}
        name="client_phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center gap-1 text-blue-700">
              <Phone className="h-4 w-4" />
              <span>Telefone (Opcional)</span>
            </FormLabel>
            <FormControl>
              <Input 
                placeholder="(00) 00000-0000"
                className="border-2 border-blue-100 focus-visible:ring-blue-500"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onFormChange();
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Endereço do Cliente (Opcional) */}
      <FormField
        control={form.control}
        name="client_address"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center gap-1 text-blue-700">
              <MapPin className="h-4 w-4" />
              <span>Endereço (Opcional)</span>
            </FormLabel>
            <FormControl>
              <Input 
                placeholder="Rua, número, bairro"
                className="border-2 border-blue-100 focus-visible:ring-blue-500"
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  onFormChange();
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Data do Recibo */}
      <FormField
        control={form.control}
        name="receipt_date"
        render={({ field }) => (
          <FormItem className="flex flex-col">
            <FormLabel className="flex items-center gap-1 text-blue-700">
              <CalendarIcon className="h-4 w-4" />
              <span>Data do Recibo</span>
            </FormLabel>
            <Popover>
              <PopoverTrigger asChild>
                <FormControl>
                  <Button
                    variant="outline"
                    className={cn(
                      "pl-3 text-left font-normal border-2 border-blue-100 focus-visible:ring-blue-500",
                      !field.value && "text-muted-foreground"
                    )}
                  >
                    {field.value ? (
                      format(field.value, "PPP", { locale: ptBR })
                    ) : (
                      <span>Selecione uma data</span>
                    )}
                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                  </Button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={field.value}
                  onSelect={(date) => {
                    field.onChange(date);
                    onFormChange();
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};

export default ReceiptClientSection;
