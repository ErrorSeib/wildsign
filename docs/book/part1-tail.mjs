// Part One pages 32-68 (65 story pages in STORY: index 0-27 are written in
// content.mjs, index 28-64 are the 37 pages below).
import { A } from './tail-a.mjs';
import { B } from './tail-b.mjs';
import { C } from './tail-c.mjs';

export const TAIL = [...A, ...B, ...C];
if (TAIL.length !== 37) throw new Error('Part One tail must hold 37 pages, has ' + TAIL.length);
