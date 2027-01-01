import { expect, it, vi } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { SignIn } from './SignIn';

const actions = { onGoogle: vi.fn(), onTest: vi.fn(), onSignOut: vi.fn() };

it('[B1] offers Google, and the test sign-in only where it exists', () => {
  const { rerender } = renderUi(<SignIn why="Sign in to send it." email={null} google test={false} {...actions} />);
  expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  expect(screen.queryByLabelText('Test email')).toBe(null);
  rerender(<SignIn why="Sign in to send it." email={null} google test {...actions} />);
  expect(screen.getByLabelText('Test email')).toBeVisible();
});
it('[B2] passes the test email on', async () => {
  const { user } = renderUi(<SignIn why="Sign in to send it." email={null} google={false} test {...actions} />);
  await user.type(screen.getByLabelText('Test email'), 'ana@test.local');
  await user.click(screen.getByRole('button', { name: 'Sign in for testing' }));
  expect(actions.onTest).toHaveBeenCalledExactlyOnceWith('ana@test.local');
});
it('[B3] says who is signed in, and lets them sign out', async () => {
  const { user } = renderUi(<SignIn why="Sign in to send it." email="ana@dlsu.edu.ph" google test {...actions} />);
  expect(screen.getByText('Signed in as ana@dlsu.edu.ph')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Continue with Google' })).toBe(null);
  await user.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(actions.onSignOut).toHaveBeenCalledTimes(1);
});
it('[B4] says so when there is no way to sign in, and when signing in failed', () => {
  const { rerender } = renderUi(<SignIn why="Sign in to send it." email={null} google={false} test={false} {...actions} />);
  expect(screen.getByText('Signing in is not set up')).toBeVisible();
  rerender(<SignIn why="Sign in to send it." email={null} google test={false} problem="Our server could not be reached." {...actions} />);
  expect(screen.getByRole('alert')).toHaveTextContent('Our server could not be reached.');
});
it('[B5] links to what is kept about people, before they sign in', () => {
  renderUi(<SignIn why="Sign in to send it." email={null} google test={false} {...actions} />);
  expect(screen.getByRole('link', { name: 'What we keep about you' })).toHaveAttribute('href', '/privacy');
});
