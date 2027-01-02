import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import type { Pool } from 'pg';
import type { User } from './api';
import { isReviewer, type Settings } from './settings';

/** They would let us act at Google in someone's name. We only need to know who signed in. */
const NO_TOKENS = { accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null };
const WEEK = 60 * 60 * 24 * 7;

/** Signing in, the same way animo.li does it: better-auth, with Google. */
export async function createAuth(settings: Settings, database: Pool) {
  const options = {
    baseURL: settings.url,
    secret: settings.secret,
    database,
    session: { expiresIn: WEEK },
    // Asks Google for a name and an email, nothing else.
    socialProviders: settings.google ? { google: settings.google } : {},
    emailAndPassword: { enabled: settings.testSignIn },
    rateLimit: { enabled: !settings.testSignIn },
    telemetry: { enabled: false },
    // better-auth would keep these. Nothing here uses them, so they are never written down.
    databaseHooks: {
      user: { create: { before: async (user: object) => ({ data: { ...user, image: null } }) } },
      session: { create: { before: async (session: object) => ({ data: { ...session, ipAddress: null, userAgent: null } }) } },
      account: {
        create: { before: async (account: object) => ({ data: { ...account, ...NO_TOKENS } }) },
        update: { before: async (account: object) => ({ data: { ...account, ...NO_TOKENS } }) },
      },
    },
  };
  await (await getMigrations(options)).runMigrations();
  const auth = betterAuth(options);

  return {
    handler: auth.handler,
    async getUser(request: Request): Promise<User | null> {
      const session = await auth.api.getSession({ headers: request.headers });
      if (!session) return null;
      const { id, name, email } = session.user;
      return { id, name, email, reviewer: isReviewer(settings, session.user) };
    },
  };
}
