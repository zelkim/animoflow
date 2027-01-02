import { useId, type ReactNode } from 'react';
import { Heading } from '../../atoms/Heading';
import { Icon, type IconName } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';

export interface SectionProps {
  title: string;
  /** One sentence. */
  description?: string;
  children: ReactNode;
  icon?: IconName;
  actions?: ReactNode;
  /** For links to this section. */
  anchor?: string;
  nested?: boolean;
}

export function Section({ title, description, children, icon, actions, anchor }: SectionProps) {
  const id = useId();
  return (
    // No box. Space and one hairline above separate it from the section before.
    <section id={anchor} aria-labelledby={id} className="flex min-w-0 scroll-mt-16 flex-col gap-6 border-t border-line-faint py-8 first:border-t-0 first:pt-0">
      <div className="flex min-w-0 items-start gap-2 text-lg">
        {icon && <span className="flex h-lh items-center text-accent"><Icon name={icon} /></span>}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Heading level={2} size="md" id={id}>{title}</Heading>
          {description && <Text tone="muted">{description}</Text>}
        </div>
        {actions}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}
