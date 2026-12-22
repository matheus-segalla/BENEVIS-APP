import React, { useState } from "react";
import { toast } from "sonner";
import ProductItemsTable from "./ProductItemsTable";
import DeleteItemDialog from "./dialogs/DeleteItemDialog";
import EditItemDialog from "./dialogs/EditItemDialog";
import type { Product } from "@/types/models";
import {
  deleteAccountItemWithBalance,
  updateAccountItemWithBalance,
  type DbAccount,
  type DbAccountItem,
} from "@/services/accounts/accountItemsService";

type ManageAccountItemsProps = {
  items: DbAccountItem[];
  account: DbAccount;
  onItemsChange: () => void;
  products: Product[];
};

const ManageAccountItems: React.FC<ManageAccountItemsProps> = ({
  items,
  account,
  onItemsChange,
  products,
}) => {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<DbAccountItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editForm, setEditForm] = useState({
    quantity: 0,
    unit_price: 0,
    retirada_por: "",
  });

  const getProductName = (productId: string) => {
    return products.find((p) => p.id === productId)?.name || "Produto não encontrado";
  };

  const handleOpenDeleteDialog = (item: DbAccountItem) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  const handleOpenEditDialog = (item: DbAccountItem) => {
    setSelectedItem(item);
    setEditForm({
      quantity: item.quantity || 0,
      unit_price: item.unit_price || 0,
      retirada_por: item.retirada_por || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleDeleteItem = async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      const result = await deleteAccountItemWithBalance(account, selectedItem);
      if (!result.ok) {
        toast.error(result.error || "Erro ao excluir item da conta");
        return;
      }

      toast.success("Item removido com sucesso");
      onItemsChange();
    } catch (err) {
      console.error("Error in delete operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!selectedItem) return;

    setIsSubmitting(true);
    try {
      const result = await updateAccountItemWithBalance(account, selectedItem, editForm);
      if (!result.ok) {
        toast.error(result.error || "Erro ao atualizar item da conta");
        return;
      }

      toast.success("Item atualizado com sucesso");
      onItemsChange();
    } catch (err) {
      console.error("Error in update operation:", err);
      toast.error("Erro ao processar a operação");
    } finally {
      setIsSubmitting(false);
      setIsEditDialogOpen(false);
    }
  };

  const productItems = items.filter((item) => item.type === "debit" && item.product_id);

  return (
    <>
      <ProductItemsTable
        items={productItems}
        products={products}
        onEdit={handleOpenEditDialog}
        onDelete={handleOpenDeleteDialog}
      />

      <DeleteItemDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirmDelete={handleDeleteItem}
        isSubmitting={isSubmitting}
      />

      <EditItemDialog
        isOpen={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSave={handleUpdateItem}
        isSubmitting={isSubmitting}
        productName={selectedItem?.product_id ? getProductName(selectedItem.product_id) : ""}
        editForm={editForm}
        setEditForm={setEditForm}
      />
    </>
  );
};

export default ManageAccountItems;
