import { describe, expect, it } from 'bun:test';
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Command } from 'commander';
import { createProgram } from './cli';
import { renderManPages, writeManPages } from './manPages';

const DATE = '2026-12-16';

const createTestProgram = (): Command => {
  const program = new Command('tool').version('1.2.3').description('Tool CLI');

  program
    .command('fill')
    .description('Fill the dictionaries\n\n.Starts with a dot \\ and backslash')
    .option('--source-locale [sourceLocale]', 'Source locale', 'en');

  const configuration = program
    .command('configuration')
    .alias('config')
    .description('Configuration operations');

  configuration
    .command('get')
    .description('Get the configuration')
    .argument('<key>', 'Configuration key');

  program.command('ci', { hidden: true }).description('Hidden command');

  return program;
};

const getPage = (fileName: string): string => {
  const page = renderManPages(createTestProgram(), { date: DATE }).find(
    (manPage) => manPage.fileName === fileName
  );

  if (!page) throw new Error(`Missing man page ${fileName}`);

  return page.content;
};

describe('renderManPages', () => {
  it('renders the program, each visible command and each alias', () => {
    const fileNames = renderManPages(createTestProgram(), { date: DATE }).map(
      ({ fileName }) => fileName
    );

    expect(fileNames).toEqual([
      'tool.1',
      'tool-fill.1',
      'tool-configuration.1',
      'tool-config.1',
    ]);
  });

  it('writes the header, synopsis and escaped options', () => {
    const page = getPage('tool-fill.1');

    expect(page).toContain(
      '.TH "TOOL\\-FILL" "1" "2026-12-16" "intlayer 1.2.3" "Intlayer Manual"'
    );
    expect(page).toContain('tool\\-fill \\- Fill the dictionaries');
    expect(page).toContain('\\fBtool fill\\fR [options]');
    expect(page).toContain('\\fB\\-\\-source\\-locale [sourceLocale]\\fR');
    expect(page).toContain('Source locale (default: "en")');
  });

  it('keeps description lines starting with a dot as text', () => {
    expect(getPage('tool-fill.1')).toContain(
      '.PP\n\\&.Starts with a dot \\e and backslash'
    );
  });

  it('documents nested subcommands in the parent page', () => {
    const page = getPage('tool-configuration.1');

    expect(page).toContain('.SS "tool configuration get"');
    expect(page).toContain('Usage: \\fBtool configuration get\\fR');
    expect(page).toContain('\\fBkey\\fR\nConfiguration key');
    expect(page).toContain('Aliases: \\fBconfig\\fR');
    expect(getPage('tool-config.1')).toBe(page);
  });

  it('lists the commands without hidden ones or help', () => {
    const page = getPage('tool.1');

    expect(page).toContain('\\fBconfiguration, config\\fR');
    expect(page).toContain(
      '\\fBtool\\-fill\\fR(1),\n\\fBtool\\-configuration\\fR(1)'
    );
    expect(page).not.toContain('Hidden command');
    expect(page).not.toMatch(/\\fBhelp\\fR/);
  });
});

describe('writeManPages', () => {
  it('replaces the pages of a previous run', () => {
    const outputDirectory = mkdtempSync(join(tmpdir(), 'intlayer-man-'));
    writeFileSync(join(outputDirectory, 'tool-removed.1'), 'stale');

    writeManPages(createTestProgram(), outputDirectory);

    expect(readdirSync(outputDirectory).sort()).toEqual([
      'tool-config.1',
      'tool-configuration.1',
      'tool-fill.1',
      'tool.1',
    ]);
  });
});

describe('intlayer man pages', () => {
  it('are all declared in the package.json `man` field', () => {
    const packageJson = JSON.parse(
      readFileSync(join(import.meta.dirname, '..', 'package.json'), 'utf8')
    ) as { man: string[] };
    const generatedPages = renderManPages(createProgram()).map(
      ({ fileName }) => `./dist/man/${fileName}`
    );

    expect([...packageJson.man].sort()).toEqual(generatedPages.sort());
  });
});
