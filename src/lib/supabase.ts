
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
    storageKey: 'benevis-auth-storage-key'
  }
});

// Função para testar a conexão com o Supabase
export const testSupabaseConnection = async (forceCheck = false) => {
  try {
    console.log('Testando conexão com o Supabase...');
    
    // Primeiro, verificar autenticação
    const { data: authData, error: authError } = await supabase.auth.getSession();
    
    if (authError) {
      console.error('Erro na autenticação Supabase:', authError);
      return false;
    }
    
    console.log('Status de autenticação:', authData.session ? 'Autenticado' : 'Não autenticado');
    
    // Mesmo sem autenticação, tentar acessar dados públicos
    const { data, error } = await supabase
      .from('products')  // Substitua por uma tabela que você tenha no seu banco
      .select('*')
      .limit(1);

    if (error) {
      console.error('Erro ao conectar no Supabase:', error);
      return false;
    }

    console.log('Conexão com o Supabase estabelecida com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro inesperado ao conectar no Supabase:', error);
    return false;
  }
};

// Chame a função de teste quando o módulo for importado
testSupabaseConnection();
