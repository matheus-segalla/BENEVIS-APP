
import { useState, useEffect } from "react";

export const useUnsavedChanges = (isOpen: boolean) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setHasUnsavedChanges(false);
      setPendingClose(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog]);

  const markAsChanged = () => {
    setHasUnsavedChanges(true);
  };

  const markAsSaved = () => {
    setHasUnsavedChanges(false);
  };

  const handleCloseAttempt = (onClose: () => void) => {
    if (hasUnsavedChanges) {
      setShowConfirmDialog(true);
      return false; // Prevent closing
    }
    onClose();
    return true; // Allow closing
  };

  const handleConfirmClose = (onClose: () => void) => {
    setShowConfirmDialog(false);
    setHasUnsavedChanges(false);
    onClose();
  };

  const handleCancelClose = () => {
    setShowConfirmDialog(false);
  };

  return {
    hasUnsavedChanges,
    showConfirmDialog,
    setShowConfirmDialog,
    markAsChanged,
    markAsSaved,
    handleCloseAttempt,
    handleConfirmClose,
    handleCancelClose
  };
};
