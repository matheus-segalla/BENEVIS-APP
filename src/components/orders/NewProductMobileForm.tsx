
import React, { useEffect } from "react";
import { Form } from "@/components/ui/form";
import { useIsMobile } from "@/hooks/use-mobile";
import { useProductFormValidation } from "@/hooks/useProductFormValidation";
import ProductFormFields from "@/components/products/ProductFormFields";
import ProductFormActions from "@/components/products/ProductFormActions";

type NewProductMobileFormProps = {
  onCreateProduct: (product: any) => void;
  products: any[];
  onClose: () => void;
};

const NewProductMobileForm: React.FC<NewProductMobileFormProps> = ({
  onCreateProduct,
  products,
  onClose
}) => {
  const isMobile = useIsMobile();
  const {
    form,
    typedName,
    nameExists,
    suggestedProducts,
    handleNameChange,
    checkNameExists,
    resetForm
  } = useProductFormValidation(products);

  // Auto-scroll to focused input on mobile
  useEffect(() => {
    if (!isMobile) return;

    const handleFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') {
        setTimeout(() => {
          target.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'center',
            inline: 'nearest'
          });
        }, 300); // Wait for keyboard animation
      }
    };

    document.addEventListener('focusin', handleFocus);
    return () => document.removeEventListener('focusin', handleFocus);
  }, [isMobile]);

  const onSubmit = async (values: any, e?: React.BaseSyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (checkNameExists(values.name)) {
      return;
    }

    const productData = {
      name: values.name.toUpperCase(),
      unit: values.unit,
      category: values.category,
      price: values.price,
      image_url: values.image_url,
    };
    
    try {
      await onCreateProduct(productData);
      onClose();
      resetForm();
    } catch (error) {
      console.error("Error creating product:", error);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    form.handleSubmit((values) => onSubmit(values, e))(e);
  };

  return (
    <div className="flex flex-col h-full min-h-0 relative">
      {/* Scrollable form content */}
      <div 
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
        style={{ 
          scrollPaddingBottom: isMobile ? '120px' : '0px',
          paddingBottom: isMobile ? 'env(safe-area-inset-bottom, 0px)' : '0px'
        }}
      >
        <Form {...form}>
          <form onSubmit={handleFormSubmit} className="h-full">
            <ProductFormFields
              form={form}
              typedName={typedName}
              nameExists={nameExists}
              suggestedProducts={suggestedProducts}
              onNameChange={handleNameChange}
            />
          </form>
        </Form>
      </div>

      <ProductFormActions
        onSubmit={() => form.handleSubmit(onSubmit)()}
        nameExists={nameExists}
      />
    </div>
  );
};

export default NewProductMobileForm;
