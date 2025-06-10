
interface AuthCacheEntry {
  isValid: boolean;
  timestamp: number;
  userId: string;
}

const AUTH_CACHE_KEY = 'auth_verification_cache';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos em millisegundos
const BACKGROUND_CHECK_INTERVAL = 30 * 60 * 1000; // 30 minutos

export class AuthCache {
  private static instance: AuthCache;
  private backgroundCheckInterval?: number;

  static getInstance(): AuthCache {
    if (!AuthCache.instance) {
      AuthCache.instance = new AuthCache();
    }
    return AuthCache.instance;
  }

  // Verifica se temos uma verificação válida em cache
  isVerificationValid(userId: string): boolean {
    try {
      const cached = localStorage.getItem(AUTH_CACHE_KEY);
      if (!cached) return false;

      const entry: AuthCacheEntry = JSON.parse(cached);
      const now = Date.now();
      
      // Verifica se o cache é válido e não expirou
      return (
        entry.isValid &&
        entry.userId === userId &&
        (now - entry.timestamp) < CACHE_DURATION
      );
    } catch (error) {
      console.error('Erro ao verificar cache de autenticação:', error);
      return false;
    }
  }

  // Salva uma verificação válida no cache
  setVerificationValid(userId: string): void {
    try {
      const entry: AuthCacheEntry = {
        isValid: true,
        timestamp: Date.now(),
        userId
      };
      localStorage.setItem(AUTH_CACHE_KEY, JSON.stringify(entry));
    } catch (error) {
      console.error('Erro ao salvar cache de autenticação:', error);
    }
  }

  // Invalida o cache (logout ou erro de autenticação)
  invalidateCache(): void {
    try {
      localStorage.removeItem(AUTH_CACHE_KEY);
    } catch (error) {
      console.error('Erro ao invalidar cache de autenticação:', error);
    }
  }

  // Verifica se precisamos de uma verificação periódica em background
  shouldRunBackgroundCheck(): boolean {
    try {
      const cached = localStorage.getItem(AUTH_CACHE_KEY);
      if (!cached) return true;

      const entry: AuthCacheEntry = JSON.parse(cached);
      const now = Date.now();
      
      // Executa verificação em background se passou muito tempo
      return (now - entry.timestamp) > BACKGROUND_CHECK_INTERVAL;
    } catch (error) {
      return true;
    }
  }

  // Inicia verificação periódica em background
  startBackgroundVerification(verifyCallback: () => Promise<void>): void {
    // Limpa interval anterior se existir
    if (this.backgroundCheckInterval) {
      clearInterval(this.backgroundCheckInterval);
    }

    this.backgroundCheckInterval = window.setInterval(async () => {
      if (this.shouldRunBackgroundCheck()) {
        try {
          await verifyCallback();
        } catch (error) {
          console.error('Erro na verificação em background:', error);
        }
      }
    }, BACKGROUND_CHECK_INTERVAL);
  }

  // Para a verificação em background
  stopBackgroundVerification(): void {
    if (this.backgroundCheckInterval) {
      clearInterval(this.backgroundCheckInterval);
      this.backgroundCheckInterval = undefined;
    }
  }
}

export const authCache = AuthCache.getInstance();
