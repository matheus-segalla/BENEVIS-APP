import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import OrderForm from "./OrderForm";
import OrderFooter from "./OrderFooter";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Order } from "@/types/orders";
import { useIsMobile } from "@/hooks/use-mobile";
import { useEffect as useEffectOnce, useState as useStateOnce } from "react";
import { supabase } from "@/integrations/supabase/client";

type EditOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order?: Order;
  onSubmitSuccess?: () => void;
  isProcessingAction?: boolean;
};

// Define a seller type
type Seller = {
  id: string;
  name: string;
};

const EditOrderDialog = ({
  isOpen,
  onOpenChange,
  order,
  onSubmitSuccess,
  isProcessingAction
}: EditOrderDialogProps) => {
  const [formDirty, setFormDirty] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState<string>("");
  const [sellers, setSellers] = useState<Seller[]>([]);
  const isMobile = useIsMobile();
  
  // For the confirmation dialog
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Load sellers from database
  useEffect(() => {
    const fetchSellers = async () => {
      // Get unique sellers from the sales table
      const { data, error } = await supabase
        .from('sales')
        .select('seller');
      
      if (error) {
        console.error('Error loading sellers:', error);
        return;
      }
      
      if (data) {
        // Process the data to get unique seller names
        const uniqueSellers = Array.from(new Set(data.map(item => item.seller)));
        const formattedSellers = uniqueSellers.map((name, index) => ({
          id: index.toString(),
          name: name
        }));
        
        setSellers(formattedSellers);
        
        // If we have sellers and no seller is selected yet, select the first one
        if (formattedSellers.length > 0 && !selectedSeller) {
          setSelectedSeller(formattedSellers[0].name);
        }
      }
    };
    
    fetchSellers();
  }, []);

  // Reset form dirty state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setFormDirty(false);
      setPendingClose(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      onOpenChange(false);
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog, onOpenChange]);

  const handleOpenChange = (open: boolean) => {
    // If attempting to close and form is dirty, show confirmation
    if (!open && formDirty) {
      setShowConfirmDialog(true);
      return;
    }
    // Otherwise proceed with normal close
    onOpenChange(open);
  };

  const handleConfirmClose = () => {
    setShowConfirmDialog(false);
    setPendingClose(true);
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  const title = order ? "Editar Pedido" : "Novo Pedido";
  
  // Header controls
  const headerControls = (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <Label htmlFor={isMobile ? "manual-mobile" : "manual-desktop"} className="text-sm whitespace-nowrap">
          Cliente manual?
        </Label>
        <Switch
          id={isMobile ? "manual-mobile" : "manual-desktop"}
          checked={isManualClient}
          onCheckedChange={setIsManualClient}
        />
      </div>
      
      <div className="flex items-center gap-2">
        <Label htmlFor={isMobile ? "seller-mobile" : "seller-desktop"} className="text-sm whitespace-nowrap">
          Vendedor:
        </Label>
        <Select value={selectedSeller} onValueChange={setSelectedSeller}>
          <SelectTrigger 
            id={isMobile ? "seller-mobile" : "seller-desktop"}
            className="w-[180px]"
          >
            <SelectValue placeholder="Selecione" />
          </SelectTrigger>
          <SelectContent>
            {sellers.map((seller) => (
              <SelectItem key={seller.id} value={seller.name}>
                {seller.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
  
  const orderFormComponent = (
    <OrderForm
      order={order}
      onSubmitSuccess={onSubmitSuccess}
      setFormDirty={setFormDirty}
      isProcessingAction={isProcessingAction}
      isManualClient={isManualClient}
      hideSubmitButtons={true} // Hide buttons in form as we'll show them in footer
      seller={selectedSeller} // Pass selected seller to OrderForm
    />
  );

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            <div className="p-6 flex-shrink-0">
              <div className="flex flex-col gap-4">
                <h3 className="text-xl font-semibold">{title}</h3>
                {headerControls}
              </div>
            </div>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-background flex-shrink-0">
              <OrderFooter 
                total={order?.total || 0} 
                order={order} 
                isSubmitting={isProcessingAction} 
              />
            </div>
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
            <DialogHeader className="p-6 flex-shrink-0">
              <div className="flex flex-col gap-4">
                <DialogTitle>{title}</DialogTitle>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  {headerControls}
                </div>
              </div>
            </DialogHeader>
            <div className="flex-1 overflow-auto px-6 pb-6">
              {orderFormComponent}
            </div>
            <div className="border-t p-6 bg-background flex-shrink-0">
              <OrderFooter 
                total={order?.total || 0} 
                order={order} 
                isSubmitting={isProcessingAction} 
              />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alterações não salvas</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem alterações não salvas. Deseja realmente sair?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleCancelClose}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmClose}>Sair sem salvar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default EditOrderDialog;
