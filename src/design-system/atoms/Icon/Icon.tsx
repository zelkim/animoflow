import {
  ArrowUpRight, Check, ChevronDown, CircleAlert, CircleCheck, Copy, GitFork, Info, Layers, LoaderCircle, Maximize, Minus, Plus, Moon, NotebookText, RotateCw, Search, Sun, TriangleAlert, X,
} from 'lucide-react';
import { cx } from '../../lib/cx';

// The whole icon set. Add one here when a component needs it, so names stay consistent.
const ICONS = {
  alert: CircleAlert, check: Check, 'chevron-down': ChevronDown, copy: Copy, external: ArrowUpRight, flow: GitFork, info: Info, layers: Layers,
  fit: Maximize, loader: LoaderCircle, minus: Minus, plus: Plus, moon: Moon, note: NotebookText, retry: RotateCw, search: Search, success: CircleCheck, sun: Sun, warning: TriangleAlert, x: X,
};
export type IconName = keyof typeof ICONS;

// Named after the text beside it, so an icon and its words always match.
const styles = { size: { xs: 'size-icon-xs', sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg' } };

export interface IconProps {
  name: IconName;
  /** The size of the text beside it. */
  size?: keyof typeof styles.size;
  /** Only when the icon is the message. Next to text, leave it out. */
  label?: string;
}

export function Icon({ name, size = 'md', label }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph className={cx('shrink-0', styles.size[size])} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />;
}
