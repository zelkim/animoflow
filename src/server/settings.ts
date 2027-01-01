/** Everything the server needs to know, from the environment. See .env.example. */
export interface Settings {
  /** Where people open the app, such as https://flow.animo.li. */
  url: string;
  secret: string;
  databaseUrl: string;
  /** Connections open at once. */
  databasePool: number;
  google: { clientId: string; clientSecret: string } | null;
  /** Anyone can sign in as anyone. Never possible outside localhost. */
  testSignIn: boolean;
  reviewers: string[];
}
const NEEDED = ['APP_URL', 'AUTH_SECRET', 'DATABASE_URL'] as const;

/** The settings, or what is wrong with them. */
export function readSettings(env: Record<string, string | undefined>): Settings | string {
  const missing = NEEDED.find((name) => !env[name]);
  if (missing) return `${missing} is not set`;
  const { APP_URL = '', AUTH_SECRET = '', DATABASE_URL = '', GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, REVIEWERS = '', TEST_SIGN_IN, DATABASE_POOL } = env;
  if (AUTH_SECRET.length < 32) return 'AUTH_SECRET needs at least 32 characters';
  if (!URL.canParse(APP_URL)) return 'APP_URL is not an address';
  const { origin, hostname } = new URL(APP_URL);
  return {
    url: origin,
    secret: AUTH_SECRET,
    databaseUrl: DATABASE_URL,
    databasePool: Number(DATABASE_POOL) || 10,
    google: GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET ? { clientId: GOOGLE_CLIENT_ID, clientSecret: GOOGLE_CLIENT_SECRET } : null,
    testSignIn: TEST_SIGN_IN === '1' && ['localhost', '127.0.0.1'].includes(hostname),
    reviewers: REVIEWERS.split(',').map((email) => email.trim().toLowerCase()).filter(Boolean),
  };
}

export function isReviewer({ reviewers, testSignIn }: Settings, { email, emailVerified }: { email: string; emailVerified: boolean }) {
  return (emailVerified || testSignIn) && reviewers.includes(email.toLowerCase());
}
