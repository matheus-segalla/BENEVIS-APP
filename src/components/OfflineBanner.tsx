
import React from 'react';
import { useOfflineStatus } from '@/hooks/useOfflineStatus';
import { AlertCircle } from 'lucide-react';

export function OfflineBanner() {
  const isOffline = useOfflineStatus();

  if (!isOffline) return null;

  return (
    <div className="bg-yellow-500 text-white py-2 px-4 fixed top-0 left-0 right-0 z-50 flex items-center justify-center">
      <AlertCircle className="mr-2 h-4 w-4" />
      <span>Você está offline. As alterações não serão salvas.</span>
    </div>
  );
}

export default OfflineBanner;
