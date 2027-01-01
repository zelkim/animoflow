import { Button } from '../../atoms/Button';
import { Heading } from '../../atoms/Heading';
import { Icon, type IconName } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';

/** Why there is nothing to show. Each reason asks for the words it needs. */
export type EmptyStateProps =
  | {
      reason: 'first-use';
      /** What is missing. Drawn large above the title. */
      icon: IconName;
      /** Three or four words. */
      title: string;
      /** One sentence: what goes here and how to add it. */
      body: string;
      action: { label: string; onClick: () => unknown };
    }
  | { reason: 'no-results'; /** Plural, such as "programs". */ things: string; query: string; onClear: () => void }
  | { reason: 'all-done'; icon: IconName; title: string; body: string };

export function EmptyState(props: EmptyStateProps) {
  const title = props.reason === 'no-results' ? `No ${props.things} match “${props.query}”` : props.title;
  const body = props.reason === 'no-results' ? 'Check the spelling, or search for something shorter.' : props.body;
  return (
    <div className="mx-auto flex max-w-dialog min-w-0 flex-col items-center gap-3 px-4 py-10 text-center">
      <Icon name={props.reason === 'no-results' ? 'search' : props.icon} size="xl" tone="muted" />
      <Heading level={3}>{title}</Heading>
      <Text tone="muted">{body}</Text>
      {props.reason === 'first-use' && <Button variant="primary" onClick={props.action.onClick}>{props.action.label}</Button>}
      {props.reason === 'no-results' && <Button onClick={props.onClear}>Clear search</Button>}
    </div>
  );
}
