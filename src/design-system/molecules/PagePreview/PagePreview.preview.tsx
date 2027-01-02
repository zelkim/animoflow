import type { Preview } from '../../lib/preview';
import { PagePreview, type PreviewPage } from './PagePreview';

const page = (width: number, height: number): PreviewPage => ({
  width,
  height,
  draw: (canvas) => {
    const context = canvas.getContext('2d');
    if (!context) return;
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeRect(80, 80, canvas.width - 160, canvas.height - 160);
  },
});

export const preview: Preview = {
  variants: { 'One page': () => <PagePreview pages={[page(1008, 612)]} />, 'Two pages': () => <PagePreview pages={[page(842, 595), page(842, 595)]} /> },
  hostile: () => <PagePreview pages={[page(4000, 300), page(300, 900)]} />,
};
