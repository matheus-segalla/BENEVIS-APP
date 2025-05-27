
import { useState, useEffect, useCallback } from "react";

export const useUnsavedChanges = (isOpen: boolean) => {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingClose, setPendingClose] = useState(false);

  // Reset state when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setHasUnsavedChanges(false);
      setPendingClose(false);
      setShowConfirmDialog(false);
    }
  }, [isOpen]);

  // Effect to handle dialog closing after confirmation
  useEffect(() => {
    if (pendingClose && !showConfirmDialog) {
      setPendingClose(false);
    }
  }, [pendingClose, showConfirmDialog]);

  const markAsChanged = useCallback(() => {
    setHasUnsavedChanges(true);
  }, []);

  const markAsSaved = useCallback(() => {
    setHasUnsavedChanges(false);
  }, []);

  const handleCloseAttempt = useCallback((onClose: () => void) => {
    if (hasUnsavedChanges) {
      setShowConfirmDialog(true);
      return false; // Prevent closing
    }
    onClose();
    return true; // Allow closing
  }, [hasUnsavedChanges]);

  const handleConfirmClose = useCallback((onClose: () => void) => {
    setShowConfirmDialog(false);
    setHasUnsavedChanges(false);
    onClose();
  }, []);

  const handleCancelClose = useCallback(() => {
    setShowConfirmDialog(false);
  }, []);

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
