
import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ImageOff, Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types/models";
import { Badge } from "@/components/ui/badge";

interface ProductsTableProps {
  products: Product[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const ProductsTable: React.FC<ProductsTableProps> = ({ products, onEdit, onDelete }) => {
  return (
    <div className="rounded-xl border-2 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted">
            <TableHead className="font-semibold text-black">Imagem</TableHead>
            <TableHead className="font-semibold text-black">Nome</TableHead>
            <TableHead className="font-semibold text-black">Categoria</TableHead>
            <TableHead className="font-semibold text-black">Unidade</TableHead>
            <TableHead className="font-semibold text-black">Preço</TableHead>
            <TableHead className="text-right font-semibold text-black">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                Nenhum produto encontrado
              </TableCell>
            </TableRow>
          ) : (
            products.map((product) => (
              <TableRow key={product.id} className="hover:bg-muted/50 group">
                <TableCell>
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-14 h-14 object-cover rounded-lg border shadow-sm group-hover:shadow"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center border group-hover:border-primary/30">
                      <ImageOff className="w-6 h-6 text-muted-foreground" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{product.name}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="bg-muted/50 font-normal">
                    {product.category}
                  </Badge>
                </TableCell>
                <TableCell>{product.unit}</TableCell>
                <TableCell className="font-medium">{formatCurrency(product.price)}</TableCell>
                <TableCell className="text-right flex justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => onEdit(product.id)}>
                    <Pencil size={14} className="mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDelete(product.id)}
                  >
                    <Trash2 size={14} className="mr-1" />
                    Excluir
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default ProductsTable;
