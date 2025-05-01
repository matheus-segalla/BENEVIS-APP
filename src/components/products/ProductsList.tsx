import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { ImageOff } from "lucide-react";
import DeleteProductDialog from "./DeleteProductDialog";
import { supabase } from "@/integrations/supabase/client";

const PRODUCT_CATEGORIES = [
  "Todos",
  "Materiais de Construção",
  "Ferramentas",
  "Elétrico",
  "Hidráulico",
  "Acabamento",
  "Jardim",
  "Pintura",
  "Geral",
];

const pageSize = 7; // Changed from 10 to 7 products per page

const ProductsList: React.FC<{ onEdit: (id: string) => void }> = ({ onEdit }) => {
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [productIdToDelete, setProductIdToDelete] = useState<string | null>(null);

  const fetchProducts = async () => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase
      .from("products")
      .select("*")
      .order("name", { ascending: true })
      .range(from, to);

    if (searchTerm.trim()) {
      query = query.ilike("name", `%${searchTerm}%`);
    }

    if (selectedCategory !== "Todos") {
      query = query.eq("category", selectedCategory);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Erro ao buscar produtos:", error);
    } else {
      setProducts(data || []);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchTerm, selectedCategory, page]);

  const handleDeleteClick = (id: string) => {
    setProductIdToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (productIdToDelete) {
      await supabase.from("products").delete().eq("id", productIdToDelete);
      setIsDeleteDialogOpen(false);
      setProductIdToDelete(null);
      fetchProducts();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div className="flex-grow">
          <Input
            placeholder="Buscar produtos..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // resetar para a primeira página
            }}
          />
        </div>
        <div className="w-1/3">
          <Select
            value={selectedCategory}
            onValueChange={(value) => {
              setSelectedCategory(value);
              setPage(1); // resetar para a primeira página
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              {PRODUCT_CATEGORIES.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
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
                <TableCell colSpan={6} className="text-center py-4 text-muted-foreground">
                  Nenhum produto encontrado
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                        <ImageOff className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>{product.name}</TableCell>
                  <TableCell>{product.category}</TableCell>
                  <TableCell>{product.unit}</TableCell>
                  <TableCell>{formatCurrency(product.price)}</TableCell>
                  <TableCell className="text-right flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEdit(product.id)}>
                      Editar
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteClick(product.id)}
                    >
                      Excluir
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-between items-center">
        <Button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
          Página Anterior
        </Button>
        <span className="text-muted-foreground">Página {page}</span>
        <Button onClick={() => setPage((p) => p + 1)} disabled={products.length < pageSize}>
          Próxima Página
        </Button>
      </div>

      <DeleteProductDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};

export default ProductsList;
