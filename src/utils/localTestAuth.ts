import type { Session, User } from '@supabase/supabase-js';

export const LOCAL_TEST_EMAIL = 'admin@admin';
export const LOCAL_TEST_PASSWORD = '123456';
export const LOCAL_TEST_USER_ID = '00000000-0000-0000-0000-000000000001';
export const LOCAL_TEST_SESSION_KEY = 'benevis_local_test_session';

/**
 * Creates a dev-only mock Supabase user and session for local testing.
 */
export const createLocalTestSession = (): { user: User; session: Session } => {
  const nowIso = new Date().toISOString();
  const expiresAt = Math.floor(Date.now() / 1000) + 86400;

  const user: User = {
    id: LOCAL_TEST_USER_ID,
    aud: 'authenticated',
    role: 'authenticated',
    email: LOCAL_TEST_EMAIL,
    email_confirmed_at: nowIso,
    phone: '',
    confirmed_at: nowIso,
    last_sign_in_at: nowIso,
    app_metadata: {
      provider: 'email',
      providers: ['email'],
    },
    user_metadata: {
      name: 'Admin Teste',
    },
    identities: [],
    created_at: nowIso,
    updated_at: nowIso,
    is_anonymous: false,
  };

  const session: Session = {
    access_token: 'local-test-token',
    refresh_token: 'local-test-refresh-token',
    expires_in: 86400,
    expires_at: expiresAt,
    token_type: 'bearer',
    user,
  };

  return { user, session };
};

/**
 * Persists a local test session in localStorage (DEV only).
 */
export const saveLocalTestSession = (): { user: User; session: Session } => {
  const localSession = createLocalTestSession();
  try {
    localStorage.setItem(LOCAL_TEST_SESSION_KEY, JSON.stringify(localSession));
  } catch (error) {
    console.error('Erro ao salvar sessão de teste local:', error);
  }
  return localSession;
};

/**
 * Reads the persisted local test session from localStorage (DEV only).
 */
export const getLocalTestSession = (): { user: User; session: Session } | null => {
  if (!import.meta.env.DEV) return null;

  try {
    const raw = localStorage.getItem(LOCAL_TEST_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { user?: User; session?: Session };
    if (parsed?.user?.id === LOCAL_TEST_USER_ID && parsed?.session) {
      return { user: parsed.user, session: parsed.session };
    }
    return null;
  } catch (error) {
    console.error('Erro ao ler sessão de teste local:', error);
    return null;
  }
};

/**
 * Clears the persisted local test session from localStorage.
 */
export const clearLocalTestSession = (): void => {
  try {
    localStorage.removeItem(LOCAL_TEST_SESSION_KEY);
  } catch (error) {
    console.error('Erro ao limpar sessão de teste local:', error);
  }
};

/**
 * Returns true when running in Vite DEV mode with an active local test session.
 */
export const isLocalTestSessionActive = (user?: User | null): boolean => {
  if (!import.meta.env.DEV) return false;
  if (user?.id === LOCAL_TEST_USER_ID) return true;
  return getLocalTestSession() !== null;
};
