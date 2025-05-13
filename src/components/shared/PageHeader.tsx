
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/ui/button";

type PageHeaderProps = {
  title: string;
  description?: string;
  onCreateNew?: () => void;
  createButtonText?: string;
  isProcessingAction?: boolean;
  buttonVariant?: VariantProps<typeof buttonVariants>["variant"];
  children?: React.ReactNode;
};

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  onCreateNew,
  createButtonText = "Novo",
  isProcessingAction = false,
  buttonVariant = "default",
  children
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {children}
        {onCreateNew && (
          <Button 
            onClick={onCreateNew}
            disabled={isProcessingAction}
            className="ml-auto"
            variant={buttonVariant}
          >
            <Plus className="mr-1 h-4 w-4" />
            {createButtonText}
          </Button>
        )}
      </div>
    </div>
  );
};

export default PageHeader;
