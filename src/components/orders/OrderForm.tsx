import React, { useState, useEffect } from "react";
import { useData } from "@/context/DataContext";
import { Customer } from "@/types/models";
import { Order } from "@/types/orders";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface OrderFormProps {
  order?: Order;
  onSubmitSuccess?: () => void;
  setFormDirty: (dirty: boolean) => void;
  isProcessingAction: boolean;
  isManualClient: boolean;
  hideSubmitButtons?: boolean;
  discount?: number;
  onTotalChange?: (total: number) => void;
  editMode?: boolean;
  hideItemsSection?: boolean; // Nova prop para ocultar a seção de itens
}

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
  hideItemsSection = false, // Valor padrão é false
}) => {
  const { customers, updateOrder, findCustomerById } = useData();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (order && order.customer_id) {
      const customer = findCustomerById(order.customer_id);
      setSelectedCustomer(customer || null);
    }
  }, [order, findCustomerById]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormDirty(false);

    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);

    const observation = formData.get("observation") as string;
    const customerId = formData.get("customer_id") as string;

    if (editMode && order) {
      // Garante que onTotalChange seja chamado com o valor correto antes da atualização
      if (onTotalChange) {
        onTotalChange(order.total);
      }

      const updates = {
        customer_id: customerId || null,
        observation: observation || null,
        discount: discount || null,
      };

      const success = await updateOrder(order.id, updates, order.items || []);
      if (success) {
        toast.success("Pedido atualizado com sucesso!");
        onSubmitSuccess?.();
      } else {
        toast.error("Erro ao atualizar pedido.");
      }
    }
  };

  const CustomerSection: React.FC<{ isManualClient: boolean; selectedCustomer: Customer | null; setSelectedCustomer: (customer: Customer | null) => void; setFormDirty: (dirty: boolean) => void }> = ({ isManualClient, selectedCustomer, setSelectedCustomer, setFormDirty }) => (
    <>
      {!isManualClient && (
        <div className="space-y-2">
          <Label htmlFor="customer_id" className="text-gray-700">
            Cliente
          </Label>
          <Select onValueChange={(value) => {
            const customer = customers.find((c) => c.id === value) || null;
            setSelectedCustomer(customer);
            setFormDirty(true);
          }}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um cliente" defaultValue={selectedCustomer?.id || ""}/>
            </SelectTrigger>
            <SelectContent>
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input type="hidden" id="customer_id" name="customer_id" value={selectedCustomer?.id || ''} />
        </div>
      )}

      {isManualClient && (
        <>
          <div className="space-y-2">
            <Label htmlFor="customer_name" className="text-gray-700">
              Nome do Cliente
            </Label>
            <Input
              type="text"
              id="customer_name"
              name="customer_name"
              placeholder="Nome do cliente"
              className="w-full border-gray-300 rounded-md"
              defaultValue={order?.customer?.name || ''}
              onChange={() => setFormDirty(true)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_address" className="text-gray-700">
              Endereço do Cliente
            </Label>
            <Input
              type="text"
              id="customer_address"
              name="customer_address"
              className="w-full border-gray-300 rounded-md"
              placeholder="Endereço do cliente"
              defaultValue={order?.customer?.address || ''}
              onChange={() => setFormDirty(true)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_phone" className="text-gray-700">
              Telefone do Cliente
            </Label>
            <Input
              type="tel"
              id="customer_phone"
              name="customer_phone"
              placeholder="Telefone do cliente"
              className="w-full border-gray-300 rounded-md"
              defaultValue={order?.customer?.phone || ''}
              onChange={() => setFormDirty(true)}
            />
          </div>
        </>
      )}
    </>
  );

  return (
    <form id="order-form" onSubmit={handleSubmit} className="space-y-6">
      <CustomerSection 
        isManualClient={isManualClient} 
        selectedCustomer={selectedCustomer}
        setSelectedCustomer={setSelectedCustomer}
        setFormDirty={setFormDirty}
      />
      
      {/* Campo de observações do pedido */}
      <div className="space-y-2">
        <Label htmlFor="observation" className="text-gray-700">
          Observações do Pedido
        </Label>
        <Textarea
          id="observation"
          name="observation"
          placeholder="Observações adicionais sobre o pedido"
          className="w-full border-gray-300 rounded-md"
          defaultValue={order?.observation || ''}
          onChange={() => setFormDirty(true)}
        />
      </div>
      
      {/* Renderiza a seção de itens apenas se hideItemsSection for false */}
      {!hideItemsSection && (
        <>
          {/* ItemsSection component or inline items section code */}
          {/* This part will not be rendered in CreateOrderDialog */}
        </>
      )}
      
      {!hideSubmitButtons && (
        <div className="flex justify-end space-x-2">
          <Button type="submit" disabled={isProcessingAction}>
            {isProcessingAction ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      )}
    </form>
  );
};

export default OrderForm;
