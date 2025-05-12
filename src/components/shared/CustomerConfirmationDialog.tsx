
import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

type CustomerData = {
  name: string;
  phone: string;
  address: string;
  id?: string;
};

interface CustomerConfirmationDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  existingCustomer: CustomerData;
  newCustomer: CustomerData;
  onConfirm: (choice: "existing" | "new" | "update") => void;
  isSubmitting?: boolean;
}

const CustomerConfirmationDialog: React.FC<CustomerConfirmationDialogProps> = ({
  isOpen,
  onOpenChange,
  existingCustomer,
  newCustomer,
  onConfirm,
  isSubmitting = false,
}) => {
  const [choice, setChoice] = React.useState<"existing" | "new" | "update">("existing");

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-amber-600">
            Cliente com mesmo telefone encontrado
          </AlertDialogTitle>
          <AlertDialogDescription>
            Encontramos um cliente com o mesmo número de telefone, mas com informações diferentes.
            Por favor, escolha como deseja prosseguir:
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          <RadioGroup 
            value={choice} 
            onValueChange={(value) => setChoice(value as "existing" | "new" | "update")}
            className="space-y-4"
          >
            <div className="flex items-start space-x-2 border p-3 rounded-md hover:bg-gray-50">
              <RadioGroupItem value="existing" id="existing" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="existing" className="font-medium text-gray-900">
                  Usar cliente existente
                </Label>
                <div className="text-sm text-gray-500 mt-1">
                  <div><strong>Nome:</strong> {existingCustomer.name}</div>
                  <div><strong>Telefone:</strong> {existingCustomer.phone}</div>
                  <div><strong>Endereço:</strong> {existingCustomer.address}</div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-2 border p-3 rounded-md hover:bg-gray-50">
              <RadioGroupItem value="new" id="new" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="new" className="font-medium text-gray-900">
                  Criar novo cliente
                </Label>
                <div className="text-sm text-gray-500 mt-1">
                  <div><strong>Nome:</strong> {newCustomer.name}</div>
                  <div><strong>Telefone:</strong> {newCustomer.phone}</div>
                  <div><strong>Endereço:</strong> {newCustomer.address}</div>
                </div>
              </div>
            </div>
            
            <div className="flex items-start space-x-2 border p-3 rounded-md hover:bg-gray-50">
              <RadioGroupItem value="update" id="update" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="update" className="font-medium text-gray-900">
                  Atualizar informações do cliente existente
                </Label>
                <div className="text-sm text-gray-500 mt-1">
                  Manter o ID do cliente existente mas atualizar nome e endereço com as novas informações.
                </div>
              </div>
            </div>
          </RadioGroup>
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isSubmitting}>
            Cancelar
          </AlertDialogCancel>
          <Button
            onClick={() => onConfirm(choice)}
            className="bg-blue-600 hover:bg-blue-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processando..." : "Confirmar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default CustomerConfirmationDialog;
