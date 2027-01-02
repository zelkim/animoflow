import { afterEach, expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { useAccount } from './useAccount';

const OUT = { user: null, signIn: { google: true, test: false } };
const IN = { user: { name: 'Ana', email: 'ana@test.local', reviewer: false }, signIn: { google: true, test: true } };
/** Answers by address. `me` is who is signed in at that moment. */
function server(refuse: string | null = null) {
  const state = { me: OUT as typeof OUT | typeof IN, asked: [] as [string, unknown][] };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    if (url === '/api/me') return new Response(JSON.stringify(state.me));
    state.asked.push([url, JSON.parse(String(init?.body))]);
    if (refuse) return new Response(JSON.stringify({ error: { message: refuse } }), { status: 403 });
    state.me = url.endsWith('sign-out') ? OUT : IN;
    return new Response('{}');
  });
  return state;
}
function Account() {
  const { user, signIn } = useAccount();
  return (
    <>
      <p role="status">{[user?.name, signIn.email, signIn.google, signIn.test, signIn.problem].map(String).join('|')}</p>
      <button onClick={() => void signIn.onTest('ana@test.local')}>Test</button>
      <button onClick={() => void signIn.onGoogle()}>Google</button>
      <button onClick={() => void signIn.onSignOut()}>Out</button>
    </>
  );
}
const press = (name: string) => screen.getByRole('button', { name });
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

it('[B1] signing in and out shows who is signed in, without a reload', async () => {
  server();
  const { user } = renderUi(<Account />);
  expect(await screen.findByText('undefined|null|true|false|null')).toBeVisible();
  await user.click(press('Test'));
  expect(await screen.findByText('Ana|ana@test.local|true|true|null')).toBeVisible();
  await user.click(press('Out'));
  expect(await screen.findByText('undefined|null|true|false|null')).toBeVisible();
});
it('[B2] a refused sign-in says why', async () => {
  server('This account is closed.');
  const { user } = renderUi(<Account />);
  await screen.findByText('undefined|null|true|false|null');
  await user.click(press('Test'));
  expect(await screen.findByText('undefined|null|true|false|This account is closed.')).toBeVisible();
});
it('[B3] Google is asked to come back to this very page, draft included', async () => {
  const state = server('stop here');
  window.history.replaceState(null, '', '/submit/send?draft=d');
  const { user } = renderUi(<Account />);
  await screen.findByText('undefined|null|true|false|null');
  await user.click(press('Google'));
  await screen.findByText('undefined|null|true|false|stop here');
  expect(state.asked).toEqual([['/api/auth/sign-in/social', { provider: 'google', callbackURL: '/submit/send?draft=d', errorCallbackURL: '/submit/send?draft=d' }]]);
});
