import { dirname } from 'node:path';
import {
  type CancellationToken,
  commands,
  type Disposable,
  EventEmitter,
  InlayHint,
  InlayHintLabelPart,
  type InlayHintsProvider,
  languages,
  Range,
  type TextDocument,
  Uri,
  WorkspaceEdit,
  workspace,
} from 'vscode';
import { getMinimalReplacement } from '../utils/getMinimalReplacement';
import {
  type DeprecatedIntlayerDependency,
  findDeprecatedIntlayerDependencies,
  findOutdatedIntlayerDependencies,
  getLatestIntlayerVersions,
  type OutdatedIntlayerDependency,
  upgradeIntlayerDependenciesText,
} from '../utils/intlayerDependencyUpgrades';
import { runPackageInstallInTerminal } from '../utils/runIntlayerCli';
import { countMajorsBehind, upgradeIntlayer } from '../utils/upgradeIntlayer';

/** Setting turning the `package.json` upgrade hints on or off. */
export const UPGRADE_HINTS_SETTING = 'intlayer.upgradeHints.enabled';

/**
 * Command rewriting every outdated Intlayer dependency of a `package.json` to
 * its `latest` version and removing the deprecated ones, so all Intlayer
 * packages stay aligned.
 */
export const UPGRADE_DEPENDENCY_COMMAND = 'intlayer.upgradeDependency';

/** Argument of {@link UPGRADE_DEPENDENCY_COMMAND}. */
type UpgradeDependencyReference = {
  uri: string;
};

/**
 * Rewrites every outdated Intlayer dependency range of a `package.json` and
 * removes the deprecated packages in a single editor edit, saves the file and runs the package manager install to
 * update the lock file. Ranges are recomputed from the current text so edits
 * made since the hint was rendered are respected.
 *
 * Across major versions, `intlayer upgrade` runs instead: the configuration and
 * content files must be migrated along with the packages.
 */
const upgradeIntlayerDependencies = async ({
  uri,
}: UpgradeDependencyReference): Promise<void> => {
  const document = await workspace.openTextDocument(Uri.parse(uri));
  const latestVersions = await getLatestIntlayerVersions(document.getText());
  // Read after the fetch, during which the text may have changed
  const packageJsonText = document.getText();
  const upgradedText = upgradeIntlayerDependenciesText(
    packageJsonText,
    latestVersions
  );

  if (upgradedText === packageJsonText) return;

  const majorUpgrade = findOutdatedIntlayerDependencies(
    packageJsonText,
    latestVersions
  ).find(
    ({ currentRange, nextRange }) =>
      countMajorsBehind(currentRange, nextRange) > 0
  );

  if (majorUpgrade) {
    // The CLI reads the file from disk
    if (document.isDirty && !(await document.save())) return;

    await upgradeIntlayer(
      dirname(document.uri.fsPath),
      majorUpgrade.nextRange.replace(/^[^\d]+/, '')
    );
    return;
  }

  const replacement = getMinimalReplacement(packageJsonText, upgradedText);
  const edit = new WorkspaceEdit();

  edit.replace(
    document.uri,
    new Range(
      document.positionAt(replacement.start),
      document.positionAt(replacement.end)
    ),
    replacement.text
  );

  if (!(await workspace.applyEdit(edit))) return;

  // The install reads the file from disk
  if (!(await document.save())) return;

  runPackageInstallInTerminal(dirname(document.uri.fsPath));
};

/** End-of-line hint of a dependency, running the upgrade when clicked. */
const createHint = (
  document: TextDocument,
  dependency: OutdatedIntlayerDependency | DeprecatedIntlayerDependency,
  label: string,
  tooltip: string
): InlayHint => {
  const reference: UpgradeDependencyReference = {
    uri: document.uri.toString(),
  };

  const upgradePart = new InlayHintLabelPart(label);
  upgradePart.tooltip = tooltip;
  upgradePart.command = {
    title: 'Upgrade Intlayer packages',
    command: UPGRADE_DEPENDENCY_COMMAND,
    arguments: [reference],
  };

  const hint = new InlayHint(
    document.lineAt(document.positionAt(dependency.rangeEndOffset).line).range
      .end,
    [upgradePart]
  );
  hint.paddingLeft = true;

  return hint;
};

const createUpgradeHint = (
  document: TextDocument,
  dependency: OutdatedIntlayerDependency,
  outdatedDependencyCount: number
): InlayHint =>
  createHint(
    document,
    dependency,
    outdatedDependencyCount > 1
      ? `upgrade all → ${dependency.nextRange}`
      : `upgrade → ${dependency.nextRange}`,
    `Upgrade every outdated Intlayer package of this package.json to its latest version (${dependency.packageName}: ${dependency.currentRange} → ${dependency.nextRange}) and remove the deprecated ones, keeping them aligned, then run your package manager's install to update the lock file. A major upgrade runs \`intlayer upgrade\`, which also migrates the configuration and content files. Use \`intlayer upgrade\` to upgrade every package.json of the project.`
  );

const createRemovalHint = (
  document: TextDocument,
  dependency: DeprecatedIntlayerDependency
): InlayHint =>
  createHint(
    document,
    dependency,
    'deprecated → remove',
    `${dependency.packageName} is no longer part of Intlayer. Remove the deprecated Intlayer packages of this package.json and upgrade the outdated ones, then run your package manager's install to update the lock file.`
  );

const createProvider = (
  onDidChangeInlayHints: InlayHintsProvider['onDidChangeInlayHints']
): InlayHintsProvider => ({
  onDidChangeInlayHints,
  provideInlayHints: async (
    document: TextDocument,
    range: Range,
    token: CancellationToken
  ): Promise<InlayHint[]> => {
    if (!workspace.getConfiguration().get<boolean>(UPGRADE_HINTS_SETTING)) {
      return [];
    }

    const packageJsonText = document.getText();
    const latestVersions = await getLatestIntlayerVersions(packageJsonText);

    if (token.isCancellationRequested) return [];

    // The text may have changed while the versions were fetched
    const currentText = document.getText();
    const outdatedDependencies = findOutdatedIntlayerDependencies(
      currentText,
      latestVersions
    );
    const isInRange = ({ rangeStartOffset }: { rangeStartOffset: number }) =>
      range.contains(document.positionAt(rangeStartOffset));

    return [
      ...outdatedDependencies
        .filter(isInRange)
        .map((dependency) =>
          createUpgradeHint(document, dependency, outdatedDependencies.length)
        ),
      ...findDeprecatedIntlayerDependencies(currentText)
        .filter(isInRange)
        .map((dependency) => createRemovalHint(document, dependency)),
    ];
  },
});

/**
 * End-of-line `upgrade → ^x.y.z` hints on the Intlayer dependencies of
 * `package.json` files that are older than their `latest` npm version, and
 * `deprecated → remove` hints on the packages Intlayer removed.
 */
export const intlayerUpgradeInlayHintsProvider = (): Disposable[] => {
  const changeEmitter = new EventEmitter<void>();

  return [
    changeEmitter,
    languages.registerInlayHintsProvider(
      [
        { language: 'json', pattern: '**/package.json', scheme: 'file' },
        { language: 'jsonc', pattern: '**/package.json', scheme: 'file' },
      ],
      createProvider(changeEmitter.event)
    ),
    commands.registerCommand(
      UPGRADE_DEPENDENCY_COMMAND,
      upgradeIntlayerDependencies
    ),
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration(UPGRADE_HINTS_SETTING)) {
        changeEmitter.fire();
      }
    }),
  ];
};
