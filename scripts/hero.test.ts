import { expect, it } from 'vitest';
import { lookup } from './hero.mjs';

const INDEX = `# HeroUI v3
- [Select](https://heroui.com/en/docs/react/components/select): Pick one
- [List Box](https://heroui.com/en/docs/react/components/list-box): A list
- [List Box Item](https://heroui.com/en/docs/react/components/list-box-item): One of them
- [Select](https://heroui.com/en/docs/native/components/select): For phones
- [选择](https://heroui.com/cn/docs/react/components/select): 选择
- [Colors](https://heroui.com/en/docs/react/getting-started/colors): Not a component`;
/** Answers like heroui.com and GitHub. Anything else does not exist. */
const site = (pages: Record<string, string>) => async (url: string) => Object.entries({ 'react/llms.txt': INDEX, ...pages }).find(([end]) => url.endsWith(end))?.[1] ?? null;
const full = site({ 'components/select': '# Select docs', 'components/select.css': '.select__trigger {}', 'components/list-box': '# List Box docs' });

it('[B1] brings the documentation and the real styles of a component', async () => {
  expect(await lookup('select', full)).toEqual({ found: true, name: 'select', docs: '# Select docs', css: '.select__trigger {}' });
});
it.each(['ListBox', 'list box', 'LIST-BOX'])('[B2] understands the name however it is written (%s)', async (query) => {
  expect(await lookup(query, full)).toEqual({ found: true, name: 'list-box', docs: '# List Box docs', css: null });
});
it('[B3] a name HeroUI does not have gets the closest ones, each once, web only', async () => {
  expect(await lookup('list', full)).toEqual({ found: false, names: ['list-box', 'list-box-item'] });
});
it('[B4] a name like nothing gets the whole list', async () => {
  expect(await lookup('CourseBox', full)).toEqual({ found: false, names: ['list-box', 'list-box-item', 'select'] });
});
it('[B5] when heroui.com cannot be reached, it says so instead of finding nothing', async () => {
  await expect(lookup('select', async () => null)).rejects.toThrow('heroui.com could not be reached');
});
