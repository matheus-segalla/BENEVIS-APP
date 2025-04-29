
import React, { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import OrderForm from "@/components/orders/OrderForm";
import { useData } from "@/context/DataContext";
import type { Order } from "@/types/orders";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Edit, Trash2, Search, Eye } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import OrderDetails from "@/components/orders/OrderDetails";
import { supabase } from "@/integrations/supabase/client";

const Orders = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | undefined>();
  const { orders, loadOrders, deleteOrder } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<Order | undefined>();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (orders) {
      setFilteredOrders(
        orders.filter(order =>
          order.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
  }, [searchTerm, orders]);

  const handleEditOrder = async (order: Order) => {
    try {
      setIsProcessingAction(true);
      // Buscar também os itens do pedido no banco
      const { data: items, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', order.id);
      
      if (error) {
        console.error('Erro ao carregar itens do pedido:', error);
        toast.error('Erro ao carregar itens do pedido');
        setIsProcessingAction(false);
        return;
      }
  
      setEditingOrder({
        ...order,
        items: items || [],
      });
  
      setIsDialogOpen(true);
      setIsProcessingAction(false);
    } catch (error) {
      console.error('Erro ao preparar pedido para edição:', error);
      toast.error('Erro inesperado ao preparar o pedido para edição');
      setIsProcessingAction(false);
    }
  };

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order);
    setIsViewDialogOpen(true);
  };

  const handleDeleteOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedOrderId) {
      const success = await deleteOrder(selectedOrderId);
      if (success) {
        toast.success("Pedido excluído com sucesso!");
        setFilteredOrders(prev => prev.filter(order => order.id !== selectedOrderId));
      }
    }
    setIsDeleteDialogOpen(false);
    setSelectedOrderId(null);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingOrder(undefined);
    loadOrders(); // Recarregar a lista de pedidos após salvar
  };

  const handleCloseViewDialog = () => {
    setIsViewDialogOpen(false);
    setViewingOrder(undefined);
  };

  // Função para impedir que o diálogo se feche quando clicamos dentro dele
  const handleDialogClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Pedidos</h1>
          <Button
            onClick={() => {
              setEditingOrder(undefined);
              setIsDialogOpen(true);
            }}
            disabled={isProcessingAction}
          >
            Novo Pedido
          </Button>
        </div>

        {/* Barra de busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome do cliente..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Lista de pedidos */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4 text-muted-foreground">
                    {searchTerm ? "Nenhum pedido encontrado com esse cliente" : "Nenhum pedido encontrado"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order.customer?.name || "Cliente não encontrado"}</TableCell>
                    <TableCell>
                      {order.order_date && typeof order.order_date === 'string'
                        ? format(new Date(order.order_date), 'dd/MM/yyyy')
                        : order.order_date instanceof Date
                          ? format(order.order_date, 'dd/MM/yyyy')
                          : 'Data desconhecida'}
                    </TableCell>
                    <TableCell>R$ {Number(order.total).toFixed(2)}</TableCell>
                    <TableCell className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewOrder(order)}
                        disabled={isProcessingAction}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditOrder(order)}
                        disabled={isProcessingAction}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => order.id && handleDeleteOrder(order.id)}
                        disabled={isProcessingAction}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Dialog para edição de pedido */}
        <Dialog 
          open={isDialogOpen} 
          onOpenChange={(open) => {
            // Só fecha se não estiver no modo de processamento
            if (!open && !isProcessingAction) {
              setIsDialogOpen(false);
            }
          }}
          modal={true}
        >
          <DialogContent 
            className="max-w-4xl" 
            onPointerDownOutside={(e) => {
              // Impedir fechamento ao clicar fora
              e.preventDefault();
            }}
            onClick={handleDialogClick}
          >
            <DialogHeader>
              <DialogTitle>
                {editingOrder ? "Editar Pedido" : "Novo Pedido"}
              </DialogTitle>
              <DialogDescription>
                {editingOrder 
                  ? "Edite os detalhes do pedido abaixo." 
                  : "Preencha os detalhes do novo pedido abaixo."}
              </DialogDescription>
            </DialogHeader>
            <OrderForm
              order={editingOrder}
              onSubmitSuccess={handleCloseDialog}
            />
          </DialogContent>
        </Dialog>

        {/* Dialog para visualização de detalhes do pedido */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-4xl">
            {viewingOrder && (
              <OrderDetails
                order={viewingOrder}
                onClose={handleCloseViewDialog}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* AlertDialog para confirmar exclusão */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Você deseja realmente excluir este pedido? Esta ação é irreversível.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDelete}>Excluir</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};

export default Orders;
