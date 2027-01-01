export interface SignInProps { why: string; email: string | null; google: boolean; test: boolean; problem?: string | null; onGoogle: () => unknown; onTest: (email: string) => unknown; onSignOut: () => unknown }
export function SignIn(_props: SignInProps) {
  return <div />;
}
