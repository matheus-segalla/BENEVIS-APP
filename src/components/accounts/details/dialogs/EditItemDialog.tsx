
import React from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";
import { calculateItemSubtotal, parseDecimalInput, roundCurrency } from "@/lib/money";

type EditFormState = {
  quantity: number;
  unit_price: number;
  retirada_por: string;
};

type EditItemDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
  isSubmitting: boolean;
  productName: string;
  editForm: EditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<EditFormState>>;
};

const EditItemDialog: React.FC<EditItemDialogProps> = ({
  isOpen,
  onOpenChange,
  onSave,
  isSubmitting,
  productName,
  editForm,
  setEditForm
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar item</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="product">Produto</Label>
            <Input 
              id="product" 
              value={productName} 
              disabled 
            />
          </div>
          
          <div>
            <Label htmlFor="quantity">Quantidade</Label>
            <Input 
              id="quantity" 
              type="number"
              min="0.001"
              step="0.001"
              value={Number.isFinite(editForm.quantity) && editForm.quantity > 0 ? editForm.quantity : ""}
              onChange={(e) => setEditForm({...editForm, quantity: parseDecimalInput(e.target.value, 3)})}
            />
          </div>
          
          <div>
            <Label htmlFor="unit_price">Preço unitário</Label>
            <Input 
              id="unit_price" 
              type="number" 
              min="0"
              step="0.01" 
              value={Number.isFinite(editForm.unit_price) ? editForm.unit_price : ""}
              onChange={(e) => setEditForm({...editForm, unit_price: roundCurrency(parseDecimalInput(e.target.value, 2))})}
            />
          </div>
          
          <div>
            <Label htmlFor="retirada_por">Retirado por (opcional)</Label>
            <Input 
              id="retirada_por" 
              value={editForm.retirada_por || ""}
              onChange={(e) => setEditForm({...editForm, retirada_por: e.target.value})}
              placeholder="Nome de quem retirou o produto"
            />
          </div>
          
          <div>
            <Label>Total</Label>
            <div className="p-2 border rounded bg-muted">
              {formatCurrency(calculateItemSubtotal(editForm.quantity, editForm.unit_price))}
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSubmitting}>Cancelar</Button>
          </DialogClose>
          <Button onClick={onSave} disabled={isSubmitting}>Salvar alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditItemDialog;
