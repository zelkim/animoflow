import { Skeleton } from '../../atoms/Skeleton';
import { Text } from '../../atoms/Text';
import { EmptyState } from '../../molecules/EmptyState';
import type { DataRegionProps } from './DataRegion';
import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { DataRegion } from './DataRegion';

const rows = ['BSA', 'BSCS-ST'];
const failed = { what: 'The programs could not be loaded', fault: 'us' } as const;
function Example(props: Pick<DataRegionProps<string[]>, 'label' | 'data' | 'error' | 'refreshing'>) {
  return (
    <DataRegion
      {...props}
      onRetry={() => {}}
      skeleton={<Skeleton shape="text" count={2} />}
      empty={<EmptyState reason="all-done" icon="check" title="All caught up" body="Every submission has been reviewed." />}
    >
      {(items) => items.map((item) => <Text key={item}>{item}</Text>)}
    </DataRegion>
  );
}

export const preview: Preview = {
  variants: {
    Loading: () => <Example label="Loading example" data={null} />,
    Empty: () => <Example label="Empty example" data={[]} />,
    Failed: () => <Example label="Failed example" data={null} error={failed} />,
    Refreshing: () => <Example label="Refreshing example" data={rows} refreshing />,
    "Failed refresh": () => <Example label="Failed refresh example" data={rows} error={failed} />,
    Loaded: () => <Example label="Loaded example" data={rows} />,
  },
  hostile: () => <Example label="Hostile example" data={[hostile.unbroken]} error={{ ...failed, what: hostile.longTitle }} />,
};
