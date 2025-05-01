import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

import CustomerSection from "../orders/CustomerSection";
import OrderItemSelector from "../orders/OrderItemSelector";
import OrderItemsList from "../orders/OrderItemsList";

import { Button } from "@/components/ui/button";
import { useData } from "@/context/DataContext";
import { useBudgetItems } from "@/hooks/budget/useBudgetItems";
import { useBudgetSubmit } from "@/hooks/budget/useBudgetSubmit";

import type { Budget, BudgetItem } from "@/types/budget";
import type { OrderItem } from "@/types/orders";

const schema = z.object({
    customer_name: z.string().min(1, "Nome obrigatório"),
    customer_phone: z.string().min(1, "Telefone obrigatório"),
    customer_address: z.string().min(1, "Endereço obrigatório"),
    order_date: z.coerce.date(),
    validity_date: z.coerce.date(),
    observations: z.string().optional(),
});

type BudgetFormSchema = z.infer<typeof schema>;

interface BudgetFormProps {
    budget?: Budget;
    onSubmitSuccess: () => void;
    isProcessingAction?: boolean;
}

const BudgetForm: React.FC<BudgetFormProps> = ({
    budget,
    onSubmitSuccess,
    isProcessingAction = false,
}) => {
    const { products } = useData();

    const form = useForm<BudgetFormSchema>({
        resolver: zodResolver(schema),
        defaultValues: {
            customer_name: budget?.customer_name || "",
            customer_phone: budget?.customer_phone || "",
            customer_address: budget?.customer_address || "",
            order_date: budget?.order_date ? new Date(budget.order_date) : new Date(),
            validity_date: budget?.validity_date ? new Date(budget.validity_date) : new Date(),
            observations: budget?.observations || "",
        },
    });

    const {
        items,
        addItem,
        updateItem,
        removeItem,
        resetItems,
        setItems,
        total,
    } = useBudgetItems();

    const { isSubmitting, saveBudget } = useBudgetSubmit();

    useEffect(() => {
        if (budget?.items) {
            const enrichedItems: OrderItem[] = budget.items.map((item: BudgetItem) => ({
                product_id: item.product_id,
                quantity: item.quantity,
                unit_price: item.unit_price,
                subtotal: item.unit_price * item.quantity,
            }));
            setItems(enrichedItems);
        }
    }, [budget, setItems]);

    const onSubmit = async (values: BudgetFormSchema) => {
        const success = await saveBudget(values, items);
        if (success) {
            form.reset();
            resetItems([]);
            onSubmitSuccess();
        }
    };

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <CustomerSection
                form={form}
                customers={[]}
                onManualChange={() => { }}
                onFormChange={() => { }}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Data do Orçamento</label>
                    <input
                        type="date"
                        {...form.register("order_date", {
                            setValueAs: (val) => new Date(val),
                        })}
                        className="w-full border p-2 rounded"
                        defaultValue={new Date().toISOString().split("T")[0]}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Validade</label>
                    <input
                        type="date"
                        {...form.register("validity_date", {
                            setValueAs: (val) => new Date(val),
                        })}
                        className="w-full border p-2 rounded"
                        defaultValue={new Date().toISOString().split("T")[0]}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium mb-1">Observações</label>
                <textarea
                    {...form.register("observations")}
                    className="w-full border p-2 rounded"
                    rows={3}
                />
            </div>

            <OrderItemSelector
                products={products}
                onAddItem={(newItem) => {
                    addItem(newItem);
                    return true;
                }}
            />

            <OrderItemsList
                items={items}
                products={products}
                onRemoveItem={removeItem}
                onUpdateItem={updateItem}
            />

            <div className="text-right font-bold text-lg">Total: R$ {total.toFixed(2)}</div>

            <div className="flex justify-between items-center mt-4">
                <Button type="submit" disabled={isSubmitting || isProcessingAction}>
                    Salvar Orçamento
                </Button>
                <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={() => window.print()}>
                        Exportar PDF
                    </Button>
                    <Button
                        type="button"
                        variant="default"
                        onClick={() => alert("Transformar em Pedido")}
                    >
                        Transformar em Pedido
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default BudgetForm;
