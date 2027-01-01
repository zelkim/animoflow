import { useState } from 'react';
import { Button } from '../../atoms/Button';
import { Icon } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';

const FAULT = {
  us: 'This is a problem on our side, not yours.',
  network: 'Your device seems to be offline. Check your connection.',
  source: 'animoAPI, where the course data comes from, did not answer.',
  busy: 'animoAPI is getting many requests. Wait a minute, then try again.',
  you: 'Check the details below and try again.',
};

/** What a failed request needs to say. */
export interface Failure {
  /** What could not be done, such as "The flowchart could not be loaded". */
  what: string;
  fault: keyof typeof FAULT;
  /** Something support can look up. */
  errorId?: string;
}

export interface ErrorStateProps extends Failure {
  onRetry: () => unknown;
}

export function ErrorState({ what, fault, errorId, onRetry }: ErrorStateProps) {
  const [copied, setCopied] = useState(false);
  const copy = async (id: string) => {
    await navigator.clipboard.writeText(id);
    setCopied(true);
  };
  return (
    <div role="alert" className="mx-auto flex max-w-dialog min-w-0 flex-col items-center gap-3 px-4 py-10 text-center">
      <span className="text-danger"><Icon name="alert" size="lg" /></span>
      <Text size="lg" weight="semibold" tone="ink">{what}</Text>
      <Text tone="muted">{FAULT[fault]}</Text>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button variant="primary" icon="retry" onClick={onRetry}>Try again</Button>
        {errorId && (
          <Button variant="ghost" icon={copied ? 'check' : 'copy'} onClick={() => copy(errorId)} aria-label={`Copy error ID ${errorId}`}>
            {errorId}
          </Button>
        )}
      </div>
      {/* Always there, so the page does not move when the word appears. */}
      {errorId && <span role="status" className="h-5 text-sm text-muted">{copied && 'Copied'}</span>}
    </div>
  );
}
