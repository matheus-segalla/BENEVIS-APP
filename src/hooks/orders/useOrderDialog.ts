import { useState, useEffect } from 'react';

export const useOrderDialog = (isOpen: boolean, onOpenChange: (open: boolean) => void) => {
  const [formDirty, setFormDirty] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);
  const [isManualClient, setIsManualClient] = useState(false);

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

  return {
    formDirty,
    setFormDirty,
    showConfirmDialog,
    setShowConfirmDialog,
    isManualClient,
    setIsManualClient,
    handleOpenChange,
    handleConfirmClose,
    handleCancelClose
  };
};
