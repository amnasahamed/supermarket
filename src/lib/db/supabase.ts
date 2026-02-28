const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

const REST_BASE = SUPABASE_URL
  ? `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1`
  : '';

type DbTable = 'products' | 'supermarkets' | 'orders';

type RequestInitWithHeaders = RequestInit & {
  headers?: Record<string, string>;
};

const dbHeaders = (extraHeaders: Record<string, string> = {}): Record<string, string> => ({
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  'Content-Type': 'application/json',
  ...extraHeaders,
});

const logDbError = (message: string, error?: unknown): void => {
  if (import.meta.env.DEV) {
    console.warn(`[db] ${message}`, error);
  }
};

export const isDatabaseConfigured = (): boolean => {
  return Boolean(REST_BASE && SUPABASE_ANON_KEY);
};

const dbRequest = async <T>(
  path: string,
  init: RequestInitWithHeaders = {}
): Promise<{ ok: boolean; data: T | null }> => {
  if (!isDatabaseConfigured()) return { ok: false, data: null };

  try {
    const response = await fetch(`${REST_BASE}${path}`, {
      ...init,
      headers: dbHeaders(init.headers),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed with ${response.status}`);
    }

    if (response.status === 204) {
      return { ok: true, data: null };
    }

    const rawBody = await response.text();
    if (!rawBody) {
      return { ok: true, data: null };
    }

    return { ok: true, data: JSON.parse(rawBody) as T };
  } catch (error) {
    logDbError(`Request failed for ${path}`, error);
    return { ok: false, data: null };
  }
};

const encodeValue = (value: string): string => {
  return encodeURIComponent(value);
};

export const fetchTableRows = async <T>(
  table: DbTable,
  orderBy: string = 'createdAt.desc'
): Promise<T[] | null> => {
  const result = await dbRequest<T[]>(
    `/${table}?select=*&order=${encodeURIComponent(orderBy)}`
  );
  return result.ok ? result.data : null;
};

export const upsertTableRow = async (
  table: DbTable,
  row: unknown
): Promise<boolean> => {
  const result = await dbRequest<unknown[]>(`/${table}?on_conflict=id`, {
    method: 'POST',
    body: JSON.stringify(row),
    headers: {
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
  });

  return result.ok;
};

export const deleteTableRow = async (
  table: DbTable,
  id: string
): Promise<boolean> => {
  const result = await dbRequest<unknown[]>(`/${table}?id=eq.${encodeValue(id)}`, {
    method: 'DELETE',
    headers: {
      Prefer: 'return=minimal',
    },
  });

  return result.ok;
};
