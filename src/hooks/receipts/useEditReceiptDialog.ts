import { useState, useEffect, useRef } from "react";
import { useReceipts } from "@/hooks/useReceipts";
import { useReceiptItems } from "@/hooks/useReceiptItems";
import { useDiscountLogic } from "@/components/receipts/form/useDiscountLogic";
import type { Receipt } from "@/types/receipts";
import { SellerType } from "@/components/shared/SellerSelect";

export const useEditReceiptDialog = (isOpen: boolean, receipt: Receipt) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fullReceipt, setFullReceipt] = useState<Receipt | null>(null);
  const [lastLoadedId, setLastLoadedId] = useState<string | null>(null);
  const { loadReceiptWithItems, updateReceipt, isReceiptLoading } = useReceipts();
  const { items, total, loadItems, addItem, removeItem, updateItem, resetItems } = useReceiptItems([]);
  
  // Use ref to prevent unnecessary re-renders
  const loadingRef = useRef(false);
  
  // Client data state - single source of truth
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [observation, setObservation] = useState("");
  const [seller, setSeller] = useState<SellerType>(null);
  
  // Use discount logic hook
  const { discount, handleDiscountChange, resetDiscount, setDiscount } = useDiscountLogic({
    initialDiscount: 0,
    total
  });
  
  // Load receipt data when dialog opens - with improved conditions
  useEffect(() => {
    const shouldLoad = isOpen && 
                      receipt && 
                      receipt.id && 
                      receipt.id !== lastLoadedId && 
                      !loadingRef.current &&
                      !isReceiptLoading(receipt.id);

    if (shouldLoad) {
      loadingRef.current = true;
      
      const fetchFullReceipt = async () => {
        console.log("=== EDIT RECEIPT DIALOG - LOADING RECEIPT (IMPROVED) ===");
        console.log("Loading receipt ID:", receipt.id);
        
        try {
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
            
            // Load items without notifications using loadItems instead of addItem
            resetItems();
            if (data.items && data.items.length > 0) {
              loadItems(data.items);
            }
          } else {
            console.error("Failed to load receipt data for editing");
          }
        } catch (error) {
          console.error("Error loading receipt:", error);
        } finally {
          loadingRef.current = false;
        }
      };
      
      fetchFullReceipt();
    }
  }, [isOpen, receipt?.id, lastLoadedId]); // Simplified dependencies
  
  // Clear data when dialog is closed - with improved cleanup
  useEffect(() => {
    if (!isOpen) {
      console.log("=== EDIT RECEIPT DIALOG - DIALOG CLOSED (CLEANUP) ===");
      
      // Reset all state but keep lastLoadedId for next time
      setFullReceipt(null);
      resetItems();
      setClientName("");
      setClientPhone("");
      setClientAddress("");
      setObservation("");
      setSeller(null);
      resetDiscount();
      loadingRef.current = false;
    }
  }, [isOpen, resetItems, resetDiscount]);

  const isLoading = isOpen && receipt && (isReceiptLoading(receipt.id) || !fullReceipt || loadingRef.current);

  return {
    isSubmitting,
    setIsSubmitting,
    fullReceipt,
    items,
    total,
    addItem,
    removeItem,
    updateItem,
    clientName,
    setClientName,
    clientPhone,
    setClientPhone,
    clientAddress,
    setClientAddress,
    observation,
    setObservation,
    seller,
    setSeller,
    discount,
    handleDiscountChange,
    isLoading,
    updateReceipt
  };
};
