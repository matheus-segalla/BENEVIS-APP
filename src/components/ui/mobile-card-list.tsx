
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Edit, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileCardAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "destructive";
}

interface MobileCardField {
  label: string;
  value: React.ReactNode;
  className?: string;
}

interface MobileCardItem {
  id: string;
  title: string;
  subtitle?: string;
  status?: {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  };
  fields: MobileCardField[];
  actions: MobileCardAction[];
}

interface MobileCardListProps {
  items: MobileCardItem[];
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  onRefresh?: () => void;
}

const MobileCardList: React.FC<MobileCardListProps> = ({
  items,
  isLoading = false,
  emptyState,
  onRefresh
}) => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return null; // Don't render on desktop
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-8">
        {emptyState || (
          <div>
            <p className="text-muted-foreground mb-4">Nenhum item encontrado</p>
            {onRefresh && (
              <Button variant="outline" onClick={onRefresh}>
                Tentar novamente
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card key={item.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm truncate">{item.title}</h3>
                {item.subtitle && (
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {item.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 ml-2">
                {item.status && (
                  <Badge variant={item.status.variant} className="text-xs">
                    {item.status.label}
                  </Badge>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {item.actions.map((action, index) => (
                      <DropdownMenuItem
                        key={index}
                        onClick={action.onClick}
                        className={action.variant === "destructive" ? "text-red-600" : ""}
                      >
                        {action.icon}
                        <span className="ml-2">{action.label}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-xs">
              {item.fields.map((field, index) => (
                <div key={index} className={field.className}>
                  <span className="text-muted-foreground">{field.label}:</span>
                  <div className="font-medium mt-1">{field.value}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export { MobileCardList };
export type { MobileCardItem, MobileCardAction, MobileCardField };
