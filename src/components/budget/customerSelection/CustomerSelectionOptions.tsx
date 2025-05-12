
import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserPlus, Users, User } from "lucide-react";

type CustomerSelectionOptionsProps = {
  budgetCustomer: {
    name: string;
    phone: string;
    address: string;
  };
  selectedOption: "existing" | "budget" | "new";
  setSelectedOption: (option: "existing" | "budget" | "new") => void;
  onCreateNewClick: () => void;
};

const CustomerSelectionOptions: React.FC<CustomerSelectionOptionsProps> = ({
  budgetCustomer,
  selectedOption,
  setSelectedOption,
  onCreateNewClick,
}) => {
  return (
    <div className="space-y-4">
      <RadioGroup 
        value={selectedOption} 
        onValueChange={(value) => setSelectedOption(value as "existing" | "budget" | "new")}
        className="space-y-3"
      >
        {/* Opção 1: Usar dados do orçamento */}
        <div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="budget" id="budget" />
            <Label htmlFor="budget" className="font-medium">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Usar dados do orçamento
              </div>
            </Label>
          </div>
          
          {selectedOption === "budget" && (
            <Card className="p-3 mt-2 text-sm bg-blue-50 border-blue-200">
              <div><strong>Nome:</strong> {budgetCustomer.name}</div>
              <div><strong>Telefone:</strong> {budgetCustomer.phone}</div>
              <div><strong>Endereço:</strong> {budgetCustomer.address}</div>
            </Card>
          )}
        </div>

        {/* Opção 2: Selecionar cliente existente */}
        <div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="existing" id="existing" />
            <Label htmlFor="existing" className="font-medium">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Selecionar cliente existente
              </div>
            </Label>
          </div>
        </div>
        
        {/* Opção 3: Cadastrar novo cliente */}
        <div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="new" id="new" />
            <Label htmlFor="new" className="font-medium">
              <div className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Cadastrar novo cliente
              </div>
            </Label>
          </div>
          
          {selectedOption === "new" && (
            <div className="mt-2">
              <Button 
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onCreateNewClick}
              >
                Cadastrar novo cliente
              </Button>
            </div>
          )}
        </div>
      </RadioGroup>
    </div>
  );
};

export default CustomerSelectionOptions;
