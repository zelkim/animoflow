import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { SignIn } from './SignIn';

const props = { why: 'Sign in so a reviewer can reach you.', email: null, google: true, test: false, onGoogle: () => {}, onTest: () => {}, onSignOut: () => {} };

export const preview: Preview = {
  variants: {
    'Signed out': () => <SignIn {...props} />,
    'With the test sign-in': () => <SignIn {...props} test />,
    'Signed in': () => <SignIn {...props} email="ana@dlsu.edu.ph" />,
    'Not set up': () => <SignIn {...props} google={false} />,
    Failed: () => <SignIn {...props} problem="Our server could not be reached. Check your connection and try again." />,
  },
  hostile: () => <SignIn {...props} email={`${hostile.unbroken}@dlsu.edu.ph`} problem={hostile.longTitle} />,
};
