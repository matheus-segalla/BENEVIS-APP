
import React from "react";
import ThemedDialog from "@/components/ui/themed-dialog";
import ThemedSheet from "@/components/ui/themed-sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { FileText } from "lucide-react";

type ResponsiveOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
};

const ResponsiveOrderDialog: React.FC<ResponsiveOrderDialogProps> = ({
  isOpen,
  onOpenChange,
  children,
  title = "Pedido",
  description = "Gerencie as informações do pedido"
}) => {
  const isMobile = useIsMobile();

  return (
    <>
      {isMobile ? (
        <ThemedSheet
          open={isOpen}
          onOpenChange={onOpenChange}
          theme="orders"
          title={title}
          description={description}
          icon={FileText}
          className="w-full p-0 flex flex-col h-[100dvh] overflow-hidden"
        >
          {children}
        </ThemedSheet>
      ) : (
        <ThemedDialog
          open={isOpen}
          onOpenChange={onOpenChange}
          theme="orders"
          title={title}
          description={description}
          icon={FileText}
          className="max-w-5xl p-0 flex flex-col h-[90vh] max-h-[90vh] overflow-hidden"
        >
          {children}
        </ThemedDialog>
      )}
    </>
  );
};

export default ResponsiveOrderDialog;
