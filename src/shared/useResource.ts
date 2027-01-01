export interface Resource<T> { data: T | null; error: Error | null; refreshing: boolean; retry: () => Promise<void> }
export const useResource = <T,>(_load: (signal: AbortSignal) => Promise<T>, _key: string): Resource<T> => ({ data: null, error: null, refreshing: false, retry: async () => {} });
