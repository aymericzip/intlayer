/**
 * Generates the `intlayer` man pages into `dist/man` from the commander
 * definitions, so they never drift from `intlayer --help`. Run after tsdown.
 */
import { join } from 'node:path';
import { createProgram } from '../src/cli';
import { writeManPages } from '../src/manPages';

const outputDirectory = join(import.meta.dirname, '..', 'dist', 'man');
const manPages = writeManPages(createProgram(), outputDirectory);

console.info(`Generated ${manPages.length} man pages in dist/man`);
