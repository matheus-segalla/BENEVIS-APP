
import React, { useCallback } from "react";
import { ImageOff, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { useIsMobile } from "@/hooks/use-mobile";

type ProductImageUploadProps = {
  imageUrl: string | null;
  onImageChange: (url: string | null) => void;
};

const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function extractStoragePathFromUrl(publicUrl: string | null): string | null {
  if (!publicUrl) return null;
  const marker = "/storage/v1/object/public/products/";
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split("?")[0]);
}

const ProductImageUpload: React.FC<ProductImageUploadProps> = ({ imageUrl, onImageChange }) => {
  const isMobile = useIsMobile();

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      toast.error("Formato inválido. Use JPG, PNG, WEBP ou GIF.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      toast.error("Imagem muito grande. O tamanho máximo permitido é 2 MB.");
      event.target.value = "";
      return;
    }

    const toastId = toast.loading("Enviando imagem...");

    try {
      const fileExt = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
      const uniqueId = typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      const filePath = `${uniqueId}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("products")
        .upload(filePath, file, { contentType: file.type, upsert: false });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from("products")
        .getPublicUrl(filePath);

      // Limpa imagem anterior do Storage se houver
      const previousPath = extractStoragePathFromUrl(imageUrl);
      if (previousPath) {
        await supabase.storage.from("products").remove([previousPath]);
      }

      onImageChange(publicUrl);
      toast.success("Imagem enviada com sucesso!", { id: toastId });
    } catch (error) {
      console.error("Error uploading image:", error);
      toast.error("Erro ao enviar imagem", { id: toastId });
    } finally {
      event.target.value = "";
    }
  }, [imageUrl, onImageChange]);

  const handleRemoveImage = useCallback(async () => {
    const previousPath = extractStoragePathFromUrl(imageUrl);
    onImageChange(null);
    if (previousPath) {
      const { error } = await supabase.storage.from("products").remove([previousPath]);
      if (error) {
        console.error("Error removing image from storage:", error);
      }
    }
  }, [imageUrl, onImageChange]);

  return (
    <div className="space-y-3">
      {imageUrl ? (
        <div className="space-y-2">
          <img 
            src={imageUrl} 
            alt="Product" 
            className={`w-full rounded-lg object-cover ${
              isMobile 
                ? 'max-w-[150px] h-[100px]' 
                : 'max-w-[200px] h-[150px]'
            }`}
          />
          <Button
            type="button"
            variant="destructive"
            onClick={handleRemoveImage}
            size={isMobile ? "sm" : "default"}
            className="w-full"
          >
            <ImageOff className="w-4 h-4 mr-2" />
            Remover Imagem
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="product-image"
          />
          <label 
            htmlFor="product-image" 
            className={`cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md w-full justify-center ${
              isMobile ? 'text-sm' : ''
            }`}
          >
            <Upload className="w-4 h-4" />
            Adicionar Imagem
          </label>
        </div>
      )}
    </div>
  );
};

export default ProductImageUpload;
