
import React from 'react';
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

interface CustomerRowActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

export const CustomerRowActions: React.FC<CustomerRowActionsProps> = ({ onEdit, onDelete }) => {
  return (
    <div className="flex justify-end gap-2">
      <Button variant="outline" size="sm" onClick={onEdit}>
        <Pencil size={14} className="mr-1" />
        Editar
      </Button>
      <Button
        variant="destructive"
        size="sm"
        onClick={onDelete}
      >
        <Trash2 size={14} className="mr-1" />
        Excluir
      </Button>
    </div>
  );
};
