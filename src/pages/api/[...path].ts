import type { APIRoute } from 'astro';
import { handle } from '@/server';

export const prerender = false;
export const ALL: APIRoute = ({ request }) => handle(request);
