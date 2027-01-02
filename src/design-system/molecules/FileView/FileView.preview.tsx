import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { FileView } from './FileView';

const PAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='200'%3E%3Crect width='320' height='200' fill='%23ddd'/%3E%3C/svg%3E";

export const preview: Preview = {
  variants: {
    Picture: () => <FileView src={PAGE} name="page 1.png" type="image/png" />,
    'Broken picture': () => <FileView src="data:image/png,broken" name="page 2.png" type="image/png" />,
  },
  hostile: () => <FileView src={PAGE} name={`${hostile.unbroken}.png`} type="image/png" />,
};
