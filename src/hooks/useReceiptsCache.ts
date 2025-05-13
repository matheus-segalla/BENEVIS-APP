
import { useState, useRef, useCallback } from "react";
import type { Receipt } from "@/types/receipts";

/**
 * Hook que gerencia um cache local de recibos para melhorar o desempenho
 * e reduzir chamadas ao banco de dados
 */
export function useReceiptsCache() {
  // Armazena o cache de recibos completos (com itens)
  const receiptCache = useRef<Record<string, Receipt>>({});
  // Controle do tempo de expiração do cache (15 minutos)
  const cacheTimestamps = useRef<Record<string, number>>({});
  const CACHE_EXPIRY_TIME = 15 * 60 * 1000; // 15 minutos em milissegundos
  
  /**
   * Adiciona ou atualiza um recibo no cache
   */
  const cacheReceipt = useCallback((receipt: Receipt) => {
    if (!receipt || !receipt.id) return;
    
    receiptCache.current[receipt.id] = receipt;
    cacheTimestamps.current[receipt.id] = Date.now();
  }, []);
  
  /**
   * Obtém um recibo do cache se disponível e válido
   */
  const getCachedReceipt = useCallback((receiptId: string): Receipt | null => {
    // Verifica se o recibo existe no cache
    if (!receiptId || !receiptCache.current[receiptId]) return null;
    
    const timestamp = cacheTimestamps.current[receiptId] || 0;
    const isCacheValid = Date.now() - timestamp < CACHE_EXPIRY_TIME;
    
    // Retorna o recibo se o cache ainda for válido
    return isCacheValid ? receiptCache.current[receiptId] : null;
  }, []);
  
  /**
   * Limpa um recibo específico do cache
   */
  const invalidateCache = useCallback((receiptId: string) => {
    if (receiptId && receiptCache.current[receiptId]) {
      delete receiptCache.current[receiptId];
      delete cacheTimestamps.current[receiptId];
    }
  }, []);
  
  /**
   * Limpa todo o cache de recibos
   */
  const clearCache = useCallback(() => {
    receiptCache.current = {};
    cacheTimestamps.current = {};
  }, []);
  
  return {
    cacheReceipt,
    getCachedReceipt,
    invalidateCache,
    clearCache
  };
}
