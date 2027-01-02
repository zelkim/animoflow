import {
  ArrowDown, ArrowUpRight, Check, ChevronDown, CircleAlert, CircleCheck, Copy, Download, GitFork, Info, Layers, LoaderCircle, Maximize, MessageSquare, Minus, Pencil, Plus, Moon, NotebookText, RotateCw, Search, Share2, Sun, Trash2, TriangleAlert, Undo2, Upload, X,
} from 'lucide-react';
import { cx } from '../../lib/cx';
import { SUBJECT_ICONS } from '../../lib/subject-icons';

// The whole icon set. Add one here when a component needs it, so names stay consistent.
const ICONS = {
  ...SUBJECT_ICONS,
  'arrow-down': ArrowDown, alert: CircleAlert, check: Check, 'chevron-down': ChevronDown, copy: Copy, external: ArrowUpRight, flow: GitFork, info: Info, layers: Layers,
  comment: MessageSquare, download: Download, edit: Pencil, share: Share2, trash: Trash2, undo: Undo2, upload: Upload,
  fit: Maximize, loader: LoaderCircle, minus: Minus, plus: Plus, moon: Moon, note: NotebookText, retry: RotateCw, search: Search, success: CircleCheck, sun: Sun, warning: TriangleAlert, x: X,
};
export type IconName = keyof typeof ICONS;

// Named after the text beside it, so an icon and its words always match.
const styles = { size: { xs: 'size-icon-xs', sm: 'size-icon-sm', md: 'size-icon-md', lg: 'size-icon-lg', xl: 'size-icon-xl' } };

export interface IconProps {
  name: IconName;
  /** The size of the text beside it. `xl` stands on its own, above a title. */
  size?: keyof typeof styles.size;
  /** Only when the icon is the message. Next to text, leave it out. */
  label?: string;
  /** Takes the color of its text unless set. */
  tone?: 'muted';
}

export function Icon({ name, size = 'md', label, tone }: IconProps) {
  const Glyph = ICONS[name];
  return <Glyph {...(size === 'xl' && { strokeWidth: 1.25 })} className={cx('shrink-0', styles.size[size], tone === 'muted' && 'text-muted')} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })} />;
}
