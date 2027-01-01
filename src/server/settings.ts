export interface Settings { url: string; secret: string; databaseUrl: string; google: { clientId: string; clientSecret: string } | null; testSignIn: boolean; reviewers: string[] }
export const readSettings = (_env: Record<string, string | undefined>): Settings | string => '';
export const isReviewer = (_s: Settings, _u: { email: string; emailVerified: boolean }): boolean => false;
