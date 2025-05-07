
import React from "react";
import AddAccountProductForm from "../AddAccountProductForm";

type AddProductsTabProps = {
  account: any;
  onSuccess: () => void;
};

const AddProductsTab: React.FC<AddProductsTabProps> = ({
  account,
  onSuccess
}) => {
  return (
    <div className="space-y-4">
      <AddAccountProductForm
        account={account}
        onSuccess={onSuccess}
      />
    </div>
  );
};

export default AddProductsTab;
