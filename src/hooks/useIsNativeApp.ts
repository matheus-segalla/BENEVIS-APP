
import { useState, useEffect } from 'react';

export const useIsNativeApp = (): boolean => {
  const [isNativeApp, setIsNativeApp] = useState(false);

  useEffect(() => {
    const checkIfNativeApp = () => {
      // Check if running as PWA on iOS
      const isIOSPWA = (window.navigator as any).standalone === true;
      
      // Check if running as PWA on Android/Desktop
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      
      // Check if running in Capacitor (for future native app support)
      const isCapacitor = !!(window as any).Capacitor;
      
      // Check if it's a mobile device
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      
      setIsNativeApp(isIOSPWA || isStandalone || isCapacitor || isMobile);
    };

    checkIfNativeApp();
  }, []);

  return isNativeApp;
};
