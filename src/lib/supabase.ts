
import { createClient } from '@supabase/supabase-js';

// Estas são variáveis de ambiente que serão configuradas no Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://dkonbuwqohdacjtzampm.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRrb25idXdxb2hkYWNqdHphbXBtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU0NTU0NDksImV4cCI6MjA2MTAzMTQ0OX0.yVnV5XBkfcisZUGbFXDSaBZn8dfHWA-Lmlvy721wU4M';

// Verificação para garantir que as variáveis estão definidas
if (!supabaseUrl || supabaseUrl === 'https://sua-url-do-supabase.supabase.co') {
  console.warn('⚠️ VITE_SUPABASE_URL não está configurado corretamente! Usando URL padrão para desenvolvimento.');
}

if (!supabaseAnonKey || supabaseAnonKey === 'sua-chave-anon-do-supabase') {
  console.warn('⚠️ VITE_SUPABASE_ANON_KEY não está configurado corretamente! Usando chave padrão para desenvolvimento.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'benevis-auth-storage-key',
    storage: localStorage
  }
});

// Estado do último teste de conexão
let lastConnectionTest = {
  timestamp: 0,
  result: false,
  inProgress: false
};

// Função para ativar/desativar modo offline
let offlineMode = false;
export const setOfflineMode = (offline: boolean) => {
  offlineMode = offline;
  return offlineMode;
};

export const isOfflineMode = () => offlineMode;

// Função para testar a conexão com o Supabase
export const testSupabaseConnection = async (forceCheck = false) => {
  // Se já existe um teste em andamento, não iniciar outro
  if (lastConnectionTest.inProgress) {
    console.log('Já existe um teste de conexão em andamento...');
    return lastConnectionTest.result;
  }
  
  // Se estamos em modo offline, retornar false imediatamente
  if (offlineMode) {
    console.log('Modo offline ativado. Ignorando teste de conexão.');
    return false;
  }

  // Se não for forçado e o último teste foi recente (menos de 10 segundos), retornar o resultado anterior
  const now = Date.now();
  if (!forceCheck && (now - lastConnectionTest.timestamp < 10000)) {
    console.log('Usando resultado recente do teste de conexão:', lastConnectionTest.result);
    return lastConnectionTest.result;
  }

  try {
    console.log('Testando conexão com o Supabase...');
    lastConnectionTest.inProgress = true;
    
    // Primeiro, verificar autenticação
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.error('Erro na autenticação Supabase:', authError);
      lastConnectionTest.result = false;
      lastConnectionTest.timestamp = now;
      return false;
    }
    
    console.log('Status de autenticação:', authData.session ? 'Autenticado' : 'Não autenticado');
    
    // Mesmo sem autenticação, tentar acessar dados públicos
    const { data, error } = await supabase
      .from('products')
      .select('count(*)', { count: 'exact', head: true })
      .limit(1);

    lastConnectionTest.result = !error;
    lastConnectionTest.timestamp = now;
    
    if (error) {
      console.error('Erro ao conectar no Supabase:', error);
      return false;
    }

    console.log('Conexão com o Supabase estabelecida com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro inesperado ao conectar no Supabase:', error);
    lastConnectionTest.result = false;
    lastConnectionTest.timestamp = now;
    return false;
  } finally {
    lastConnectionTest.inProgress = false;
  }
};

// Exportar uma função para forçar verificação de conexão
export const forceConnectionCheck = () => testSupabaseConnection(true);

// Chame a função de teste quando o módulo for importado
testSupabaseConnection();
