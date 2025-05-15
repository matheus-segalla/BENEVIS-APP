
import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

type ResponsiveOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
};

const ResponsiveOrderDialog: React.FC<ResponsiveOrderDialogProps> = ({
  isOpen,
  onOpenChange,
  children,
}) => {
  const isMobile = useIsMobile();

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
          <SheetContent className="w-full p-0 overflow-hidden flex flex-col">
            {children}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden p-0 flex flex-col">
            {children}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default ResponsiveOrderDialog;
