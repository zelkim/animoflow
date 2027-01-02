import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { Section } from './Section';

it('[B1] a part of a section is a region of its own, one heading level down', () => {
  renderUi(<Section title="Programs"><Section title="Computer Studies" nested actions="6 programs">BSCS-ST</Section></Section>);
  expect(screen.getByRole('heading', { level: 2, name: 'Programs' })).toBeVisible();
  expect(screen.getByRole('heading', { level: 3, name: 'Computer Studies' })).toBeVisible();
  expect(screen.getByRole('region', { name: 'Computer Studies' })).toHaveTextContent('6 programs');
});
