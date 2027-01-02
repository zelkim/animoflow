import { useState } from 'react';
import { Button } from '../../atoms/Button';
import { Link } from '../../atoms/Link';
import { Text } from '../../atoms/Text';
import { Field } from '../../molecules/Field';
import { Notice } from '../../molecules/Notice';

export interface SignInProps {
  /** One sentence: what signing in is for. */
  why: string;
  /** Who is signed in, or null. */
  email: string | null;
  /** Which ways there are. `test` only exists on a developer's computer. */
  google: boolean;
  test: boolean;
  /** Why the last try failed. */
  problem?: string | null;
  onGoogle: () => unknown;
  onTest: (email: string) => unknown;
  onSignOut: () => unknown;
}

export function SignIn({ why, email, google, test, problem, onGoogle, onTest, onSignOut }: SignInProps) {
  const [testEmail, setTestEmail] = useState('');
  const failed = problem && <Notice tone="danger" title="That did not go through">{problem}</Notice>;
  if (email)
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <Text>{`Signed in as ${email}`}</Text>
          <Button size="sm" onClick={onSignOut}>Sign out</Button>
        </div>
        {failed}
      </div>
    );
  return (
    <div className="flex min-w-0 flex-col items-start gap-3">
      <Text tone="muted">{why}</Text>
      {google && <Button variant="primary" onClick={onGoogle}>Continue with Google</Button>}
      {test && (
        <div className="flex w-full max-w-dialog min-w-0 flex-col items-start gap-2">
          <div className="w-full"><Field label="Test email" value={testEmail} onChange={setTestEmail} placeholder="student@test.local" /></div>
          <Button onClick={() => onTest(testEmail.trim())} disabled={!testEmail.trim()}>Sign in for testing</Button>
        </div>
      )}
      <Text><Link href="/privacy">What we keep about you</Link></Text>
      {!google && !test && <Notice tone="warning" title="Signing in is not set up">The server has no Google client yet. Flowcharts and your own versions still open.</Notice>}
      {failed}
    </div>
  );
}
