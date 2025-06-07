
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

const ProductImageUpload: React.FC<ProductImageUploadProps> = ({ imageUrl, onImageChange }) => {
  const isMobile = useIsMobile();

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Show loading toast
    toast.loading("Enviando imagem...");

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from('products')
        .upload(filePath, file);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(filePath);

      onImageChange(publicUrl);
      toast.success("Imagem enviada com sucesso!");
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error("Erro ao enviar imagem");
    }
  }, [onImageChange]);

  const handleRemoveImage = useCallback(() => {
    onImageChange(null);
  }, [onImageChange]);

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
