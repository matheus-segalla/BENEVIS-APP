
import React from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

type ResponsiveOrderDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  preventCloseOnOutsideClick?: boolean;
  onCloseAttempt?: () => boolean; // Returns true if should close, false if should prevent
};

const ResponsiveOrderDialog: React.FC<ResponsiveOrderDialogProps> = ({
  isOpen,
  onOpenChange,
  children,
  preventCloseOnOutsideClick = false,
  onCloseAttempt
}) => {
  const isMobile = useIsMobile();

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      // If there's a close attempt handler, use it
      if (onCloseAttempt) {
        const shouldClose = onCloseAttempt();
        if (!shouldClose) {
          return; // Prevent closing
        }
      }
    }
    onOpenChange(open);
  };

  const handleInteractOutside = (event: Event) => {
    if (preventCloseOnOutsideClick) {
      event.preventDefault();
      // Trigger close attempt if handler exists
      if (onCloseAttempt) {
        onCloseAttempt();
      }
    }
  };

  return (
    <>
      {isMobile ? (
        <Sheet open={isOpen} onOpenChange={handleOpenChange}>
          <SheetContent 
            className="w-full p-0 flex flex-col h-[100dvh] overflow-hidden [&>button]:hidden"
            onInteractOutside={handleInteractOutside}
          >
            {children}
          </SheetContent>
        </Sheet>
      ) : (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
          <DialogContent 
            className="max-w-5xl p-0 flex flex-col h-[90vh] max-h-[90vh] overflow-hidden [&>button]:hidden"
            onInteractOutside={handleInteractOutside}
          >
            {children}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
};

export default ResponsiveOrderDialog;
