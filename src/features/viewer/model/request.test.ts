import { expect, it } from 'vitest';
import { readRequest } from './request';

it('[B1] reads the program and ID number from the address', () => {
  expect(readRequest('?program=AB-PSM%20(Fast%20Track)&id=118')).toEqual({ program: 'AB-PSM (Fast Track)', id: '118' });
});
it.each(['', '?program=BSA', '?id=123', '?program=&id=123', '?program=BSA&id=abc'])('[B2] an address without both (%s) asks for nothing', (search) => {
  expect(readRequest(search)).toBe(null);
});
