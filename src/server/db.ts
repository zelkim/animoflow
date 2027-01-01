/** The part of node-postgres we use. PGlite has the same one, so tests run without a server. */
export interface Db { query<T>(sql: string, values?: unknown[]): Promise<{ rows: T[] }> }
export const SCHEMA: string[] = [];
