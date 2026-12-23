import { describe, it, expect, vi } from "vitest";
import { fetchAllPages } from "@/lib/supabasePagination";

describe("fetchAllPages (PostgREST > 1000 rows pagination)", () => {
  it("busca múltiplas páginas até esgotar registros sem truncar em 1000", async () => {
    const queryPage = vi.fn(async (from: number, to: number) => {
      if (from === 0 && to === 1) {
        return { data: [{ id: 1 }, { id: 2 }], error: null };
      }
      if (from === 2 && to === 3) {
        return { data: [{ id: 3 }, { id: 4 }], error: null };
      }
      return { data: [{ id: 5 }], error: null };
    });

    const result = await fetchAllPages<{ id: number }>(queryPage, 2);

    expect(result.error).toBeNull();
    expect(result.data).toHaveLength(5);
    expect(result.data.map((r) => r.id)).toEqual([1, 2, 3, 4, 5]);
    expect(queryPage).toHaveBeenCalledTimes(3);
  });

  it("interrompe imediatamente e retorna erro quando alguma página falha", async () => {
    const fakeError = { message: "DB error", details: "", hint: "", code: "500", name: "PostgrestError" };
    const queryPage = vi.fn(async (from: number) => {
      if (from === 0) return { data: [{ id: 1 }, { id: 2 }], error: null };
      return { data: null, error: fakeError };
    });

    const result = await fetchAllPages<{ id: number }>(queryPage, 2);

    expect(result.data).toEqual([]);
    expect(result.error).toEqual(fakeError);
    expect(queryPage).toHaveBeenCalledTimes(2);
  });

  it("retorna array vazio para tabela sem registros", async () => {
    const queryPage = vi.fn(async () => ({ data: [], error: null }));
    const result = await fetchAllPages<{ id: number }>(queryPage, 1000);

    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
    expect(queryPage).toHaveBeenCalledTimes(1);
  });
});
