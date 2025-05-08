
import React from "react";
import ClearAccountDialog from "../dialogs/ClearAccountDialog";
import ClearAccountSuccessDialog from "../dialogs/ClearAccountSuccessDialog";

type AccountDialogsProps = {
  isClearDialogOpen: boolean;
  setIsClearDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSuccessDialogOpen: boolean;
  setIsSuccessDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isSubmitting: boolean;
  handleClearAccount: (shouldPrint: boolean) => Promise<void>;
  handlePrintAfterSuccess: () => void;
  handleViewHistory: () => void;
  handleReturnToAccount: () => void;
  clearedAmount: number;
  customerName: string;
  balance: number;
};

const AccountDialogs: React.FC<AccountDialogsProps> = ({
  isClearDialogOpen,
  setIsClearDialogOpen,
  isSuccessDialogOpen,
  setIsSuccessDialogOpen,
  isSubmitting,
  handleClearAccount,
  handlePrintAfterSuccess,
  handleViewHistory,
  handleReturnToAccount,
  clearedAmount,
  customerName,
  balance,
}) => {
  return (
    <>
      {/* Clear Account Confirmation Dialog */}
      <ClearAccountDialog 
        isOpen={isClearDialogOpen}
        onOpenChange={setIsClearDialogOpen}
        onConfirm={handleClearAccount}
        isSubmitting={isSubmitting}
        balance={balance}
      />

      {/* Clear Account Success Dialog */}
      <ClearAccountSuccessDialog
        isOpen={isSuccessDialogOpen}
        onClose={() => setIsSuccessDialogOpen(false)}
        onPrint={handlePrintAfterSuccess}
        onViewHistory={handleViewHistory}
        onReturn={handleReturnToAccount}
        clearedAmount={clearedAmount}
        customerName={customerName}
      />
    </>
  );
};

export default AccountDialogs;
