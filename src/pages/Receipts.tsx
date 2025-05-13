
import React, { useState } from "react";
import Layout from "@/components/Layout";
import { useReceipts } from "@/hooks/useReceipts";
import { useData } from "@/context/DataContext";
import { Receipt } from "@/types/receipts";
import ReceiptsPageHeader from "@/components/receipts/ReceiptsPageHeader";
import ReceiptsTable from "@/components/receipts/ReceiptsTable";
import CreateReceiptDialog from "@/components/receipts/dialogs/CreateReceiptDialog";
import EditReceiptDialog from "@/components/receipts/dialogs/EditReceiptDialog";
import ViewReceiptDialog from "@/components/receipts/dialogs/ViewReceiptDialog";
import DeleteReceiptDialog from "@/components/receipts/dialogs/DeleteReceiptDialog";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

const Receipts = () => {
  const { receipts, isLoading, deleteReceipt, loadReceipts } = useReceipts();
  const { products } = useData();

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  // Selected receipt for operations
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  
  // Handle CRUD operations
  const handleCreateNew = () => {
    setIsCreateDialogOpen(true);
  };
  
  const handleEditReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsEditDialogOpen(true);
  };
  
  const handleViewReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsViewDialogOpen(true);
  };
  
  const handleDeleteReceipt = (receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setIsDeleteDialogOpen(true);
  };
  
  const handleConfirmDelete = async () => {
    if (selectedReceipt) {
      await deleteReceipt(selectedReceipt.id);
      setIsDeleteDialogOpen(false);
      setSelectedReceipt(null);
    }
  };
  
  return (
    <Layout>
      <div className="container mx-auto py-6">
        <ReceiptsPageHeader onCreateNew={handleCreateNew} />
        
        {isLoading ? (
          <div className="flex justify-center p-8">
            <LoadingSpinner size={32} />
          </div>
        ) : (
          <ReceiptsTable
            receipts={receipts}
            onView={handleViewReceipt}
            onEdit={handleEditReceipt}
            onDelete={handleDeleteReceipt}
          />
        )}
        
        {/* Create Dialog */}
        <CreateReceiptDialog
          isOpen={isCreateDialogOpen}
          onClose={() => {
            setIsCreateDialogOpen(false);
            loadReceipts();
          }}
        />
        
        {/* Edit Dialog */}
        {selectedReceipt && (
          <EditReceiptDialog
            isOpen={isEditDialogOpen}
            onClose={() => {
              setIsEditDialogOpen(false);
              loadReceipts();
              setSelectedReceipt(null);
            }}
            receipt={selectedReceipt}
          />
        )}
        
        {/* View Dialog */}
        {selectedReceipt && (
          <ViewReceiptDialog
            isOpen={isViewDialogOpen}
            onClose={() => {
              setIsViewDialogOpen(false);
              setSelectedReceipt(null);
            }}
            receipt={selectedReceipt}
          />
        )}
        
        {/* Delete Dialog */}
        {selectedReceipt && (
          <DeleteReceiptDialog
            isOpen={isDeleteDialogOpen}
            onClose={() => {
              setIsDeleteDialogOpen(false);
              setSelectedReceipt(null);
            }}
            onDelete={handleConfirmDelete}
            receipt={selectedReceipt}
          />
        )}
      </div>
    </Layout>
  );
};

export default Receipts;
