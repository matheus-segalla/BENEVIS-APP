
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useReceipts } from "@/hooks/useReceipts";
import type { Receipt, ReceiptItem } from "@/types/receipts";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import ReceiptDialogHeader from "../dialog/ReceiptDialogHeader";
import ReceiptDialogContent from "../dialog/ReceiptDialogContent";
import ReceiptDialogFooter from "../dialog/ReceiptDialogFooter";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { toast } from "sonner";
import { SellerType } from "@/components/shared/SellerSelect";
import { useDiscountLogic } from "../form/useDiscountLogic";

type EditReceiptDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  receipt: Receipt;
};

const EditReceiptDialog: React.FC<EditReceiptDialogProps> = ({ isOpen, onClose, receipt }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const [lastLoadedId, setLastLoadedId] = useState<string | null>(null);
  const { loadReceiptWithItems, updateReceipt, isReceiptLoading } = useReceipts();
  const { items, total, addItem, removeItem, updateItem, resetItems } = useReceiptItems([]);
  
  // Simplified client data state - this is now the single source of truth
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  const [seller, setSeller] = useState<SellerType>(null);
  
  // Use our discount logic hook
  const { discount, handleDiscountChange, resetDiscount, setDiscount } = useDiscountLogic({
    initialDiscount: 0,
    total
  });
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        console.log("=== EDIT RECEIPT DIALOG - LOADING RECEIPT ===");
        console.log("Loading full receipt data for editing:", receipt.id);
        setLastLoadedId(receipt.id);
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          console.log("Receipt loaded successfully:", {
            id: data.id,
            clientName: data.client_name,
            clientPhone: data.client_phone,
            clientAddress: data.client_address,
            observation: data.observation,
            seller: data.seller
          });
          
          setFullReceipt(data);
          setDiscount(data.discount || 0);
          
          // Set client data state - single source of truth
          setClientName(data.client_name || "");
          setClientPhone(data.client_phone || "");
          setClientAddress(data.client_address || "");
          setObservation(data.observation || "");
          setSeller(data.seller);
          
          // Load items
          resetItems();
          if (data.items && data.items.length > 0) {
            data.items.forEach(item => addItem(item));
          }
        } else {
          console.error("Failed to load receipt data for editing");
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt, loadReceiptWithItems, lastLoadedId, resetItems, setDiscount, addItem]);
  
  // Clear data when dialog is closed
  useEffect(() => {
    if (!isOpen) {
      console.log("=== EDIT RECEIPT DIALOG - DIALOG CLOSED ===");
      setFullReceipt(null);
      resetItems();
      setClientName("");
      setClientPhone("");
      setClientAddress("");
      setObservation("");
      setSeller(null);
      resetDiscount();
    }
  }, [isOpen, resetItems, resetDiscount]);
  
  const handleSubmit = async (formData: any) => {
    console.log("=== EDIT RECEIPT DIALOG - SUBMIT START ===");
    console.log("Form data received:", formData);
    console.log("Current local client state:", {
      clientName,
      clientPhone,
      clientAddress,
      observation,
      seller
    });
    
    if (!fullReceipt) {
      console.error("Cannot submit: fullReceipt is null");
      return;
    }
    
    // Use local state as the authoritative source for client data
    const finalClientName = clientName || "";
    const finalClientPhone = clientPhone || "";
    const finalClientAddress = clientAddress || "";
    const finalObservation = observation || "";
    const finalSeller = seller;
    
    if (!finalSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    // Build enriched form data with our local client state
    const enrichedFormData = {
      ...formData,
      client_name: finalClientName,
      client_phone: finalClientPhone,
      client_address: finalClientAddress,
      observation: finalObservation,
      seller: finalSeller,
      total: formData.total || (total - discount),
      discount: discount > 0 ? discount : undefined
    };
    
    console.log("Enriched form data being sent to updateReceipt:", {
      client_name: enrichedFormData.client_name,
      client_phone: enrichedFormData.client_phone,
      client_address: enrichedFormData.client_address,
      observation: enrichedFormData.observation,
      seller: enrichedFormData.seller,
      total: enrichedFormData.total,
      discount: enrichedFormData.discount
    });
    
    setIsSubmitting(true);
    try {
      const result = await updateReceipt(fullReceipt.id, enrichedFormData, items);
      if (result) {
        console.log("Receipt updated successfully with client data:", {
          client_name: enrichedFormData.client_name,
          client_phone: enrichedFormData.client_phone,
          client_address: enrichedFormData.client_address,
          seller: enrichedFormData.seller
        });
        onClose();
      } else {
        console.error("Receipt update failed");
      }
    } catch (error) {
      console.error("Exception during receipt update:", error);
      toast.error("Erro ao atualizar recibo");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Enhanced client data change handlers with detailed logging
  const handleClientNameChange = (value: string) => {
    console.log("EditReceiptDialog - Client name changed to:", value);
    setClientName(value);
  };

  const handleClientPhoneChange = (value: string) => {
    console.log("EditReceiptDialog - Client phone changed to:", value);
    setClientPhone(value);
  };

  const handleClientAddressChange = (value: string) => {
    console.log("EditReceiptDialog - Client address changed to:", value);
    setClientAddress(value);
  };

  const handleObservationChange = (value: string) => {
    console.log("EditReceiptDialog - Observation changed to:", value);
    setObservation(value);
  };

  const handleSellerChange = (value: SellerType) => {
    console.log("EditReceiptDialog - Seller changed to:", value);
    setSeller(value);
  };
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
        <ReceiptDialogHeader
          title="Editar Recibo"
          onClose={onClose}
        />
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 flex-1">
            <LoadingSpinner size={32} className="text-receipt-600 mb-4" />
            <p className="text-muted-foreground">Carregando dados do recibo...</p>
          </div>
        ) : fullReceipt ? (
          <>
            <ReceiptDialogContent
              receipt={fullReceipt}
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              items={items}
              addItem={addItem}
              removeItem={removeItem}
              updateItem={updateItem}
              clientData={{
                clientName,
                clientPhone,
                clientAddress,
                observation,
                seller
              }}
              onClientDataChange={{
                setClientName: handleClientNameChange,
                setClientPhone: handleClientPhoneChange,
                setClientAddress: handleClientAddressChange,
                setObservation: handleObservationChange,
                setSeller: handleSellerChange
              }}
            />
            
            <ReceiptDialogFooter
              total={total}
              isSubmitting={isSubmitting}
              discount={discount}
              onDiscountChange={handleDiscountChange}
              onSubmit={handleSubmit}
            />
          </>
        ) : (
          <div className="py-8 text-center flex-1">
            <p className="text-red-500">Não foi possível carregar os dados do recibo.</p>
            <button 
              onClick={() => loadReceiptWithItems(receipt.id)}
              className="mt-2 text-receipt-600 hover:text-receipt-800 underline"
            >
              Tentar novamente
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditReceiptDialog;
