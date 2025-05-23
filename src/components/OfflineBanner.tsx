
import React, { useEffect, useState } from "react";
import { useOfflineStatus } from "@/hooks/useOfflineStatus";
import { useAuth } from "@/hooks/useAuth";
import { WifiOffIcon, RefreshCcwIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import type { ConnectionStatus } from "@/utils/connectionManager";

export const OfflineBanner: React.FC = () => {
  // Return null to effectively remove the banner
  return null;
};
