
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import ReceiptsPageHeader from "@/components/receipts/ReceiptsPageHeader";
import ReceiptsTable from "@/components/receipts/ReceiptsTable";
import CreateReceiptDialog from "@/components/receipts/dialogs/CreateReceiptDialog";
import EditReceiptDialog from "@/components/receipts/dialogs/EditReceiptDialog";
import ViewReceiptDialog from "@/components/receipts/dialogs/ViewReceiptDialog";
import DeleteReceiptDialog from "@/components/receipts/dialogs/DeleteReceiptDialog";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt } from "@/types/receipts";

const Receipts = () => {
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  
  // Data loading
  const { receipts, isLoading, loadReceipts, deleteReceipt } = useReceipts();

  useEffect(() => {
    loadReceipts();
  }, [loadReceipts]);

  const handleOpenCreateDialog = () => setCreateDialogOpen(true);
  
  const handleViewReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setViewDialogOpen(true);
  };
  
  const handleEditReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setEditDialogOpen(true);
  };
  
  const handleDeleteReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setDeleteDialogOpen(true);
  };
  
  const handleConfirmDelete = async () => {
    if (selectedReceipt) {
      await deleteReceipt(selectedReceipt.id);
    }
  };

  return (
    <Layout>
      <div className="container mx-auto py-6">
        <ReceiptsPageHeader onCreateNew={handleOpenCreateDialog} />
        
        {isLoading ? (
          <div className="text-center py-10">
            <p>Carregando recibos...</p>
          </div>
        ) : (
          <ReceiptsTable
            receipts={receipts}
            onView={handleViewReceipt}
            onEdit={handleEditReceipt}
            onDelete={handleDeleteReceipt}
          />
        )}
        
        {/* Dialogs */}
        <CreateReceiptDialog
          isOpen={createDialogOpen}
          onClose={() => setCreateDialogOpen(false)}
        />
        
        {selectedReceipt && (
          <>
            <ViewReceiptDialog
              isOpen={viewDialogOpen}
              onClose={() => setViewDialogOpen(false)}
              receipt={selectedReceipt}
            />
            
            <EditReceiptDialog
              isOpen={editDialogOpen}
              onClose={() => setEditDialogOpen(false)}
              receipt={selectedReceipt}
            />
            
            <DeleteReceiptDialog
              isOpen={deleteDialogOpen}
              onClose={() => setDeleteDialogOpen(false)}
              onDelete={handleConfirmDelete}
              receipt={selectedReceipt}
            />
          </>
        )}
      </div>
    </Layout>
  );
};

export default Receipts;
