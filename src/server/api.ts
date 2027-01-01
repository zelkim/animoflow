import type { Db } from './db';
export interface User { id: string; name: string; email: string; reviewer: boolean }
export interface ApiOptions { db: Db; origin: string; getUser: (request: Request) => Promise<User | null>; signIn: { google: boolean; test: boolean } }
export const createApi = (_options: ApiOptions) => async (_request: Request): Promise<Response> => new Response('{}', { status: 501 });
