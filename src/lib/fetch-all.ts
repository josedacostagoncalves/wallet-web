const PAGE = 1000; // PostgREST default max rows per request; anything beyond it is dropped without an error

/** Reads every row of a query, page by page. The query needs a unique sort (end with `id`) so pages don't overlap. */
export async function fetchAll<T>(
  query: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await query(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) return out;
  }
}
