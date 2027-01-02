import { deflateRawSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeVersion, encodeVersion, fromFile, toFile } from './share';
import { newVersion, withChange } from './version';

const mine = { ...withChange(withChange(newVersion('AB-PSM (Fast Track)', '118'), 'A', { note: 'Sección ñ 🎓 with Ana' }), 'B', { color: 'blue', at: { year: 2, term: 1, row: 4 } }), updatedAt: '2027-01-01T00:00:00.000Z' };

describe('a share link', () => {
  it('[B1] carries the name, program and every change', async () => {
    const back = await decodeVersion(await encodeVersion(mine));
    expect([back?.name, back?.program, back?.batchId, back?.changes]).toEqual([mine.name, mine.program, mine.batchId, mine.changes]);
  });
  it('[B2] opens as a new version, so a copy never replaces the original', async () => {
    expect((await decodeVersion(await encodeVersion(mine)))?.id).not.toBe(mine.id);
  });
  it('[B3] uses only characters that survive in an address', async () => {
    expect(await encodeVersion(mine)).toMatch(/^[A-Za-z0-9_-]+$/);
  });
  it('[B4] stays short enough for a chat message with 70 colored courses', async () => {
    let v = newVersion('BSCS-ST', '123');
    for (let i = 0; i < 70; i++) v = withChange(v, `COURSE${i}`, { color: 'blue' });
    expect((await encodeVersion(v)).length).toBeLessThan(600);
  });
  it.each(['', 'hello', '%%%', 'AAAA', 'x'.repeat(300_000)])('[B5] text that is not a version is refused, not crashed on', async (text) => {
    expect(await decodeVersion(text)).toBe(null);
  });
  it('[B6] a small link that unpacks to something huge is refused', async () => {
    const bomb = deflateRawSync(JSON.stringify({ ...mine, name: 'x'.repeat(50_000_000) })).toString('base64url');
    expect(await decodeVersion(bomb)).toBe(null);
  });
});

describe('a file', () => {
  it('[B7] is named after the version and brings everything back', () => {
    const file = toFile(mine);
    expect(file.name).toBe('my-ab-psm-fast-track.animoflow.json');
    expect(fromFile(file.text)?.changes).toEqual(mine.changes);
  });
  it('[B8] that is not a version is refused', () => {
    expect([fromFile('{'), fromFile('[]'), fromFile('{"program":1}')]).toEqual([null, null, null]);
  });
});

describe('the limits of a share link', () => {
  it('[B9] a valid version padded to 50 MB is refused', async () => {
    const padded = deflateRawSync(JSON.stringify(mine) + ' '.repeat(50_000_000)).toString('base64url');
    expect(padded.length).toBeLessThan(200_000);
    expect(await decodeVersion(padded)).toBe(null);
  });
  it('[B10] the largest version someone can make still fits', async () => {
    let v = newVersion('BSA', '123');
    for (let i = 0; i < 400; i++) v = withChange(v, `COURSE${i}`, { note: Array.from({ length: 280 }, (_, j) => String.fromCharCode(97 + ((i * 31 + j * j * 7) % 26))).join('') });
    expect((await decodeVersion(await encodeVersion(v)))?.changes).toEqual(v.changes);
  });
});
