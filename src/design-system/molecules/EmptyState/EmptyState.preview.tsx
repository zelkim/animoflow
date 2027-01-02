import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { EmptyState } from './EmptyState';

export const preview: Preview = {
  variants: {
    "First use": () => <EmptyState reason="first-use" icon="layers" title="No versions yet" body="Your own copies of a flowchart are kept here. Pick a program to start one." action={{ label: 'Pick a program', onClick: () => {} }} />,
    "Search found none": () => <EmptyState reason="no-results" things="programs" query="BSXX" onClear={() => {}} />,
    "All done": () => <EmptyState reason="all-done" icon="check" title="All caught up" body="Every submission has been reviewed." />,
  },
  hostile: () => <EmptyState reason="no-results" things="programs" query={hostile.unbroken} onClear={() => {}} />,
};
