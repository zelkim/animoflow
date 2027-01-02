import { expect, it } from 'vitest';
import { GRADES, statusColor } from './grades';

it('[B1] every grade has a color: passed green, failed red, withdrawn orange, going on blue', () => {
  expect(Object.fromEntries(GRADES.map((g) => [g, statusColor(g)]))).toEqual({
    '4.0': 'lime', '3.5': 'lime', '3.0': 'lime', '2.5': 'lime', '2.0': 'lime', '1.5': 'lime', '1.0': 'lime', '0.0': 'red', P: 'lime', F: 'red', W: 'orange', IP: 'blue',
  });
});
