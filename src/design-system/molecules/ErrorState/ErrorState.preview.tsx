import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { ErrorState } from './ErrorState';

export const preview: Preview = {
  variants: {
    "Our fault": () => <ErrorState what="The flowchart could not be loaded" fault="us" errorId="af-7Q2" onRetry={() => {}} />,
    Offline: () => <ErrorState what="The programs could not be loaded" fault="network" onRetry={() => {}} />,
  },
  hostile: () => <ErrorState what={hostile.longTitle} fault="source" errorId={hostile.unbroken} onRetry={() => {}} />,
};
