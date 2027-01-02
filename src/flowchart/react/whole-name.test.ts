import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { Program } from '@/shared/animoapi';
import { iconOf } from './program-icons';
import { searchPrograms } from './programs';

const real: Program[] = JSON.parse(readFileSync(new URL('../../../tests/contracts/programs.json', import.meta.url), 'utf8')).items;
const first = (query: string) => searchPrograms(real, query, '')[0]?.program;

it('[R1] a whole program name puts that program before the double degrees that contain it', () => {
  expect(['accountancy', ' Economics ', 'Bachelor of Science in Accountancy', 'legal management'].map(first)).toEqual(['BSA', 'AB-ECM', 'BSA', 'LGL']);
});
it('[B2] Economics and Science programs have the icon of their subject', () => {
  const icons = (...programs: string[]) => programs.map(iconOf).map(String);
  expect(icons('AB-ECM (Fast Track)', 'ECM-BSA', 'BS-AEF', 'AEF-MGT', 'BS-AEI', 'AEI-ADV', 'BS-AEL')).toEqual(['coins', 'coins', 'chart-candlestick', 'chart-candlestick', 'factory', 'factory', 'chart-line']);
  expect(icons('BHBIOS', 'BPMPH', 'BSABIO', 'BSBCH', 'BSBIO-MBB', 'BSBIO-MEDS', 'BSBIO-SEC')).toEqual(['person-standing', 'stethoscope', 'paw-print', 'test-tubes', 'dna', 'heart-pulse', 'leaf']);
  expect(icons('BSCHY-BUS', 'BSCHYFSS', 'BSMTH-CAP', 'BSAPHS', 'BSPHY-FIN', 'BSPHY-MI', 'BSPHY-MS', 'BSSTT')).toEqual(['flask-conical', 'wheat', 'sigma', 'atom', 'atom', 'scan', 'gem', 'chart-spline']);
});
