import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Command, Help } from 'commander';

/** A generated man page. */
export type ManPage = {
  /** File name, such as `intlayer-fill.1` */
  fileName: string;
  /** roff source of the page */
  content: string;
};

/** Options of {@link renderManPages}. */
export type RenderManPagesOptions = {
  /** Date printed in the page footer, `YYYY-MM-DD`. Defaults to today */
  date?: string;
};

const MAN_SECTION = 1;
const DOCUMENTATION_URL = 'https://intlayer.org/doc/concept/cli';

/** Escapes text so roff prints it verbatim (`-` stays a copyable hyphen). */
const escapeRoff = (text: string): string =>
  text
    .replaceAll('\\', '\\e')
    .replaceAll('-', '\\-')
    .split('\n')
    .map((line) => (/^[.']/.test(line) ? `\\&${line}` : line))
    .join('\n');

const bold = (text: string): string => `\\fB${escapeRoff(text)}\\fR`;

/** Splits a description into roff paragraphs (none when it is empty). */
const toParagraphs = (text: string): string[] => {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => escapeRoff(paragraph.trim()))
    .filter(Boolean);

  return paragraphs.length > 0 ? [paragraphs.join('\n.PP\n')] : [];
};

/** Full command path, such as `intlayer init skills`. */
const getCommandPath = (command: Command): string => {
  const names: string[] = [];

  for (
    let current: Command | null = command;
    current;
    current = current.parent
  ) {
    names.unshift(current.name());
  }

  return names.join(' ');
};

/** Subcommands listed by `--help`, without commander's `help` command. */
const getVisibleSubcommands = (command: Command, help: Help): Command[] =>
  help
    .visibleCommands(command)
    .filter((subcommand) => subcommand.name() !== 'help');

const getSummary = (command: Command): string =>
  (command.summary() || command.description()).split('\n')[0] ?? '';

const getPageName = (command: Command): string =>
  getCommandPath(command).replaceAll(' ', '-');

const renderDefinitionList = (
  entries: { term: string; description: string }[]
): string[] =>
  entries.flatMap(({ term, description }) => [
    '.TP',
    bold(term),
    // An empty text line would print a blank line
    escapeRoff(description) || '\\&',
  ]);

/** Renders the usage, aliases, arguments and options of a command. */
const renderCommandDetails = (
  command: Command,
  help: Help,
  headingMacro: '.SH' | '.SS'
): string[] => {
  const lines: string[] = [];
  const isSection = headingMacro === '.SH';
  const subHeading = (title: string): string[] =>
    isSection ? [`.SH ${title.toUpperCase()}`] : ['.PP', bold(`${title}:`)];

  const aliases = command.aliases();
  if (aliases.length > 0) {
    lines.push('.PP', `Aliases: ${aliases.map(bold).join(', ')}`);
  }

  const visibleArguments = help.visibleArguments(command);
  if (visibleArguments.length > 0) {
    lines.push(
      ...subHeading('Arguments'),
      ...renderDefinitionList(
        visibleArguments.map((argument) => ({
          term: help.argumentTerm(argument),
          description: help.argumentDescription(argument),
        }))
      )
    );
  }

  const visibleOptions = help.visibleOptions(command);
  if (visibleOptions.length > 0) {
    lines.push(
      ...subHeading('Options'),
      ...renderDefinitionList(
        visibleOptions.map((option) => ({
          term: help.optionTerm(option),
          description: help.optionDescription(option),
        }))
      )
    );
  }

  return lines;
};

/** Renders every nested subcommand as a `.SS` section, depth first. */
const renderSubcommandSections = (command: Command, help: Help): string[] =>
  getVisibleSubcommands(command, help).flatMap((subcommand) => {
    const subcommandHelp = subcommand.createHelp();

    return [
      `.SS "${escapeRoff(getCommandPath(subcommand))}"`,
      ...toParagraphs(subcommand.description()),
      '.PP',
      `Usage: ${bold(getCommandPath(subcommand))} ${escapeRoff(subcommand.usage())}`,
      ...renderCommandDetails(subcommand, subcommandHelp, '.SS'),
      ...renderSubcommandSections(subcommand, subcommandHelp),
    ];
  });

const renderHeader = (
  command: Command,
  version: string,
  date: string
): string[] => {
  const pageName = getPageName(command);

  return [
    `.TH "${escapeRoff(pageName.toUpperCase())}" "${MAN_SECTION}" "${date}" "${escapeRoff(`intlayer ${version}`)}" "Intlayer Manual"`,
    '.SH NAME',
    `${escapeRoff(pageName)} \\- ${escapeRoff(getSummary(command))}`,
    '.SH SYNOPSIS',
    `${bold(getCommandPath(command))} ${escapeRoff(command.usage())}`,
    '.SH DESCRIPTION',
    ...toParagraphs(command.description()),
  ];
};

const renderSeeAlso = (pageNames: string[]): string[] => [
  '.SH SEE ALSO',
  pageNames.map((pageName) => `${bold(pageName)}(${MAN_SECTION})`).join(',\n'),
  '.PP',
  escapeRoff(DOCUMENTATION_URL),
];

const toManPage = (fileStem: string, lines: string[]): ManPage => ({
  fileName: `${fileStem}.${MAN_SECTION}`,
  content: `${lines.join('\n')}\n`,
});

/**
 * Renders the man pages of a CLI: one for the program, one per top-level
 * command (nested subcommands documented in it, like `git-remote(1)`), and a
 * copy under each alias so `man intlayer-config` works too.
 */
export const renderManPages = (
  program: Command,
  { date = new Date().toISOString().slice(0, 10) }: RenderManPagesOptions = {}
): ManPage[] => {
  const version = program.version() ?? '';
  const programName = program.name();
  const programHelp = program.createHelp();
  const commands = getVisibleSubcommands(program, programHelp);

  const programPage = toManPage(programName, [
    ...renderHeader(program, version, date),
    '.PP',
    `Run ${bold(`man ${programName}-<command>`)} for the options of a command.`,
    ...renderCommandDetails(program, programHelp, '.SH'),
    '.SH COMMANDS',
    ...renderDefinitionList(
      commands.map((command) => ({
        term: [command.name(), ...command.aliases()].join(', '),
        description: getSummary(command),
      }))
    ),
    ...renderSeeAlso(commands.map(getPageName)),
  ]);

  const commandPages = commands.flatMap((command) => {
    const help = command.createHelp();
    const lines = [
      ...renderHeader(command, version, date),
      ...renderCommandDetails(command, help, '.SH'),
    ];
    const subcommandSections = renderSubcommandSections(command, help);

    if (subcommandSections.length > 0) {
      lines.push('.SH COMMANDS', ...subcommandSections);
    }

    lines.push(...renderSeeAlso([programName]));

    return [command.name(), ...command.aliases()].map((name) =>
      toManPage(`${programName}-${name}`, lines)
    );
  });

  return [programPage, ...commandPages];
};

/**
 * Writes the man pages of a CLI into `outputDirectory`, removing pages left by
 * commands that no longer exist.
 */
export const writeManPages = (
  program: Command,
  outputDirectory: string
): ManPage[] => {
  const manPages = renderManPages(program);

  rmSync(outputDirectory, { recursive: true, force: true });
  mkdirSync(outputDirectory, { recursive: true });

  for (const { fileName, content } of manPages) {
    writeFileSync(join(outputDirectory, fileName), content);
  }

  return manPages;
};
