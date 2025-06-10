
import { useState, useCallback, useRef } from 'react';
import { authCache } from '@/utils/authCache';

interface UseAuthVerificationReturn {
  isVerifying: boolean;
  verifyWithCache: (userId: string, verifyFn: () => Promise<boolean>) => Promise<boolean>;
  lastVerificationTime: number | null;
}

export const useAuthVerification = (): UseAuthVerificationReturn => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [lastVerificationTime, setLastVerificationTime] = useState<number | null>(null);
  const verificationTimeoutRef = useRef<number>();

  const verifyWithCache = useCallback(async (
    userId: string, 
    verifyFn: () => Promise<boolean>
  ): Promise<boolean> => {
    // Se temos uma verificação válida em cache, não precisamos verificar novamente
    if (authCache.isVerificationValid(userId)) {
      console.log('=== AUTH VERIFICATION - USANDO CACHE ===');
      return true;
    }

    // Debounce: cancela verificação anterior se ainda estiver pendente
    if (verificationTimeoutRef.current) {
      clearTimeout(verificationTimeoutRef.current);
    }

    return new Promise((resolve) => {
      verificationTimeoutRef.current = window.setTimeout(async () => {
        if (isVerifying) {
          console.log('=== AUTH VERIFICATION - JÁ VERIFICANDO, PULANDO ===');
          resolve(true);
          return;
        }

        setIsVerifying(true);
        
        try {
          console.log('=== AUTH VERIFICATION - EXECUTANDO VERIFICAÇÃO ===');
          const isValid = await verifyFn();
          
          if (isValid) {
            authCache.setVerificationValid(userId);
            setLastVerificationTime(Date.now());
          } else {
            authCache.invalidateCache();
          }
          
          resolve(isValid);
        } catch (error) {
          console.error('Erro na verificação de autenticação:', error);
          authCache.invalidateCache();
          resolve(false);
        } finally {
          setIsVerifying(false);
        }
      }, 100); // Debounce de 100ms
    });
  }, [isVerifying]);

  return {
    isVerifying,
    verifyWithCache,
    lastVerificationTime
  };
};
