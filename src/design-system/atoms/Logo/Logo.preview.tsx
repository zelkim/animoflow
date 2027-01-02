import type { Preview } from '../../lib/preview';
import { Logo } from './Logo';

export const preview: Preview = { variants: { Small: () => <Logo />, Large: () => <Logo size="lg" /> } };
