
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
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

const Receipts = () => {
  // Dialog states
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  
  // Error state for loading timeouts
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Data loading
  const { receipts, isLoading, loadReceipts, deleteReceipt } = useReceipts();

  useEffect(() => {
    const loadData = async () => {
      setLoadError(null);
      
      // Set a timeout to detect if loading takes too long
      const timeoutId = setTimeout(() => {
        setLoadError("Carregamento demorou muito tempo. Verifique sua conexão ou tente novamente mais tarde.");
      }, 10000); // 10 second timeout
      
      try {
        await loadReceipts();
        clearTimeout(timeoutId);
      } catch (error) {
        clearTimeout(timeoutId);
        setLoadError("Erro ao carregar recibos. Por favor, tente novamente.");
      }
    };
    
    loadData();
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

  const renderContent = () => {
    if (loadError) {
      return (
        <Alert variant="destructive" className="my-8">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Erro de carregamento</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      );
    }
    
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-16">
          <LoadingSpinner size={40} className="mb-4" />
          <p className="text-muted-foreground">Carregando recibos...</p>
        </div>
      );
    }
    
    return (
      <ReceiptsTable
        receipts={receipts}
        onView={handleViewReceipt}
        onEdit={handleEditReceipt}
        onDelete={handleDeleteReceipt}
      />
    );
  };

  return (
    <Layout>
      <div className="container mx-auto py-6">
        <ReceiptsPageHeader onCreateNew={handleOpenCreateDialog} />
        
        {renderContent()}
        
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
