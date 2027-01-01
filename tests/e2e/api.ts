import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export const contract = (name: string) => readFileSync(`tests/contracts/${name}.json`, 'utf8');
const json = (body: string, status = 200) => ({ status, body, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' } });

/** Answers animoAPI calls with its own saved responses, so these tests need no network. */
export async function api(page: Page, override: Record<string, () => { status?: number; body: string } | 'abort'> = {}) {
  await page.route('https://api.animo.li/**', async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const custom = override[path]?.();
    if (custom === 'abort') return route.abort();
    if (custom) return route.fulfill(json(custom.body, custom.status));
    if (path === '/v1/programs') return route.fulfill(json(contract('programs')));
    if (path === '/v1/checklists/BSCS-ST/123') return route.fulfill(json(contract('checklist-BSCS-ST-123')));
    if (path === '/v1/checklists/BSA/123') return route.fulfill(json(contract('checklist-BSA-123')));
    return route.fulfill(json(contract('not-found'), 404));
  });
}
export const violations = async (page: Page) => {
  const { violations: found } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return found.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.failureSummary?.split('\n')[1]?.trim()}`));
};
export const openChart = async (page: Page, program = 'BSCS-ST') => {
  await page.goto(`/flowchart?program=${program}&id=123`);
  await page.getByRole('button', { name: /^CCPROG1,|^FDNACCT,/ }).waitFor();
};
export const course = (page: Page, code: string) => page.getByRole('button', { name: new RegExp(`^${code},`) });
/** Opens one of our dropdowns and picks an option by its full text. */
export async function choose(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
  await page.getByRole('listbox').waitFor({ state: 'hidden' });
}
/** Opens a grade badge and picks a grade by its full name. */
export async function giveGrade(page: Page, label: string, grade: string) {
  await page.getByRole('button', { name: new RegExp(`^${label}, `) }).click();
  const popover = page.getByRole('dialog', { name: label, exact: true });
  await popover.getByRole('button', { name: grade, exact: true }).click();
  await popover.waitFor({ state: 'hidden' });
}
