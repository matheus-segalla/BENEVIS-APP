
import { createClient } from '@supabase/supabase-js';

// Estas são variáveis de ambiente que serão configuradas no Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://sua-url-do-supabase.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sua-chave-anon-do-supabase';

// Verificação para garantir que as variáveis estão definidas
if (!supabaseUrl || supabaseUrl === 'https://sua-url-do-supabase.supabase.co') {
  console.warn('⚠️ VITE_SUPABASE_URL não está configurado! Por favor, configure a variável de ambiente.');
}

if (!supabaseAnonKey || supabaseAnonKey === 'sua-chave-anon-do-supabase') {
  console.warn('⚠️ VITE_SUPABASE_ANON_KEY não está configurado! Por favor, configure a variável de ambiente.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Função para testar a conexão com o Supabase
export const testSupabaseConnection = async () => {
  try {
    console.log('Testando conexão com o Supabase...');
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
