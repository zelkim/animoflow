import { useState } from 'react';
import { getMe, signInForTesting, signInWithGoogle, signOut, type Me } from './submission';
import { useResource } from './useResource';

/** Who is signed in, and everything the SignIn component needs. */
export function useAccount() {
  const me = useResource(getMe, 'me');
  const [problem, setProblem] = useState<string | null>(null);
  const attempt = (action: () => Promise<unknown>) => async () => {
    setProblem(null);
    try {
      await action();
      await me.retry();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  };
  const user: Me['user'] = me.data?.user ?? null;
  return {
    /** null while asking, and when our server cannot be reached. */
    me: me.data,
    user,
    error: me.error,
    retry: me.retry,
    signIn: {
      email: user?.email ?? null,
      google: me.data?.signIn.google ?? false,
      test: me.data?.signIn.test ?? false,
      problem,
      // Comes back to this very page, draft included.
      onGoogle: () => attempt(() => signInWithGoogle(`${window.location.pathname}${window.location.search}`))(),
      onTest: (email: string) => attempt(() => signInForTesting(email))(),
      onSignOut: attempt(signOut),
    },
  };
}
