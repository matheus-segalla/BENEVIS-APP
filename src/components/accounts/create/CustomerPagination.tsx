
import React from "react";
import StandardPagination from "@/components/shared/StandardPagination";

type CustomerPaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

const CustomerPagination: React.FC<CustomerPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  return (
    <div className="border-t p-4 bg-white">
      <StandardPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
      />
    </div>
  );
};

export default CustomerPagination;
