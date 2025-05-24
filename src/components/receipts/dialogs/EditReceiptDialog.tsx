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
  
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  const [seller, setSeller] = useState<SellerType>(null);
  
  // Use our new discount logic hook
  const { discount, handleDiscountChange, resetDiscount, setDiscount } = useDiscountLogic({
    initialDiscount: 0,
    total
  });
  
  useEffect(() => {
    if (isOpen && receipt && receipt.id !== lastLoadedId) {
      const fetchFullReceipt = async () => {
        console.log("Loading full receipt data for editing:", receipt.id);
        setLastLoadedId(receipt.id);
        const data = await loadReceiptWithItems(receipt.id);
        if (data) {
          console.log("Receipt loaded successfully with seller:", data.seller);
          setFullReceipt(data);
          setDiscount(data.discount || 0);
          setClientName(data.client_name || "");
          setClientPhone(data.client_phone || "");
          setClientAddress(data.client_address || "");
          setObservation(data.observation || "");
          setSeller(data.seller); // Explicitly set seller state
          // Carrega os itens no hook useReceiptItems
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
  
  // Limpa os dados quando o diálogo é fechado
  useEffect(() => {
    if (!isOpen) {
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
    if (!fullReceipt) {
      console.error("Cannot submit: fullReceipt is null");
      return;
    }
    
    // Ensure seller is included in form data, using local state as fallback
    const finalSeller = formData.seller || seller;
    
    if (!finalSeller) {
      toast.error("Erro", {
        description: "Selecione um vendedor"
      });
      console.error("Form submission failed: No seller selected");
      return;
    }
    
    console.log("Submitting receipt update with seller:", finalSeller);
    
    // Make sure seller is included in the final form data
    const enrichedFormData = {
      ...formData,
      seller: finalSeller
    };
    
    setIsSubmitting(true);
    try {
      const result = await updateReceipt(fullReceipt.id, enrichedFormData, items);
      if (result) {
        console.log("Receipt updated successfully");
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
  
  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt);
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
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
                seller // Pass the seller state directly
              }}
              onClientDataChange={{
                setClientName,
                setClientPhone,
                setClientAddress,
                setObservation,
                setSeller // Ensure setSeller is passed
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
