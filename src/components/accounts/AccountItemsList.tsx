
import React from "react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Edit, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { 
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction
} from "@/components/ui/alert-dialog";
import type { AccountItem } from "@/types/models";

interface AccountItemsListProps {
  items: AccountItem[];
  onAddItem: () => void;
  onEditItem: (item: AccountItem) => void;
  onDeleteItem: (itemId: string) => void;
}

const AccountItemsList = ({ 
  items, 
  onAddItem,
  onEditItem,
  onDeleteItem
}: AccountItemsListProps) => {
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-medium">Itens da Conta</h4>
        <Button onClick={onAddItem}>+ Adicionar Item</Button>
      </div>
      
      <div className="border rounded-md overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Data</th>
              <th className="px-4 py-2 text-left">Descrição</th>
              <th className="px-4 py-2 text-left">Quem Retirou</th>
              <th className="px-4 py-2 text-right">Valor</th>
              <th className="px-4 py-2 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                  Nenhum item adicionado à conta
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-2">
                    {item.date instanceof Date 
                      ? format(item.date, 'dd/MM/yyyy') 
                      : format(new Date(item.date), 'dd/MM/yyyy')}
                  </td>
                  <td className="px-4 py-2">{item.description}</td>
                  <td className="px-4 py-2">{item.retirada_por || "-"}</td>
                  <td className="px-4 py-2 text-right">
                    <span className={item.type === 'debit' ? 'text-red-600' : 'text-green-600'}>
                      {item.type === 'debit' ? '-' : '+'} {formatCurrency(item.amount)}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">
                    {item.type === 'debit' && (
                      <div className="flex justify-center space-x-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onEditItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remover Item</AlertDialogTitle>
                              <AlertDialogDescription>
                                Tem certeza que deseja remover este item da conta?
                                Esta ação não pode ser desfeita.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onDeleteItem(item.id)}>
                                Remover
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AccountItemsList;
