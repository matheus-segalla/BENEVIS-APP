import type { PostgrestError } from "@supabase/supabase-js";

const DEFAULT_PAGE_SIZE = 1000;
const MAX_PAGES = 50; // teto de segurança: até 50.000 registros

type PageResult<T> = {
  data: T[] | null;
  error: PostgrestError | null;
};

/**
 * Busca todas as páginas de uma consulta Supabase usando `.range(from, to)`,
 * evitando o truncamento silencioso no limite padrão de 1.000 linhas do PostgREST.
 */
export async function fetchAllPages<T>(
  queryPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
  pageSize: number = DEFAULT_PAGE_SIZE
): Promise<{ data: T[]; error: PostgrestError | null }> {
  const allRows: T[] = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const { data, error } = await queryPage(from, to);

    if (error) {
      return { data: [], error };
    }

    const rows = data || [];
    allRows.push(...rows);

    if (rows.length < pageSize) {
      break;
    }
  }

  return { data: allRows, error: null };
}
