
import React from "react";
import ClearAccountDialog from "../dialogs/ClearAccountDialog";
import ClearAccountSuccessDialog from "../dialogs/ClearAccountSuccessDialog";

type AccountDialogsProps = {
  isClearAccountDialogOpen: boolean;
  setIsClearAccountDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isPaymentHistoryDialogOpen: boolean;
  setIsPaymentHistoryDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isDeleteHistoryDialogOpen: boolean;
  setIsDeleteHistoryDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  customer: any;
  account: any;
  payments: any[];
  onClearAccount: (shouldPrint: boolean) => Promise<void>;
  onDeleteHistory: () => Promise<void>;
  onDeletePayment: (paymentId: string) => Promise<void>;
};

const AccountDialogs: React.FC<AccountDialogsProps> = ({
  isClearAccountDialogOpen,
  setIsClearAccountDialogOpen,
  isPaymentHistoryDialogOpen,
  setIsPaymentHistoryDialogOpen,
  isDeleteHistoryDialogOpen,
  setIsDeleteHistoryDialogOpen,
  customer,
  account,
  payments,
  onClearAccount,
  onDeleteHistory,
  onDeletePayment,
}) => {
  return (
    <>
      {/* Clear Account Confirmation Dialog */}
      <ClearAccountDialog 
        isOpen={isClearAccountDialogOpen}
        onOpenChange={setIsClearAccountDialogOpen}
        onConfirm={async (shouldPrint: boolean) => await onClearAccount(shouldPrint)}
        isSubmitting={false}
        balance={account?.balance || 0}
      />

      {/* TODO: Add other dialogs like payment history and delete history when needed */}
    </>
  );
};

export default AccountDialogs;
