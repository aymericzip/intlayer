export * from './contentSyntaxMigration/migrateContentDeclarations';
export * from './detectFormatCommand';
export * from './getContentDeclarationFileTemplate';
export * from './init/aiSetup';
export * from './init/analyticsSetup';
export * from './init/databaseSetup';
export * from './init/editorSetup';
export {
  type StudioCredentials,
  enableEditorInConfig,
  findEnvFile,
  setAiInConfig,
  setupStudioCredentials,
  writeStudioCredentialsToEnv,
  writeEnvVariables,
} from './init/studio';
export * from './init/index';
export * from './init/migrateConfig';
export * from './init/removeUnusedSyncPlugins';
export * from './init/upgradeIntlayerPackages';
export type { RoutingMode } from './init/utils';
export {
  CI_PROVIDERS,
  type CIProvider,
  getCIPipelines,
} from './init/utils/ciPipelines';
export type { CIPipelineFile, CIPipelineOptions } from './init/utils/ciScripts';
export {
  type GitRemoteRepository,
  type GitRepositoryProvider,
  parseGitRemoteUrl,
} from './init/utils/gitProvider';
export * from './init/utils/contentLayout';
export {
  type MigrateIntlayerConfigResult,
  type MovedConfigurationKey,
  migrateIntlayerConfig,
  type SkippedConfigurationKey,
} from './init/utils/migrateIntlayerConfig';
export {
  fetchLatestPackageVersion,
  getIntlayerDependencies,
  type IntlayerDependency,
  isDeprecatedIntlayerPackage,
  toRange,
} from './init/utils/intlayerDependencies';
export { NEXT_INTLAYER_BABEL_CONFIG_CONTENT } from './init/utils/nextCompilerBabel';
export {
  COMPAT_I18N_LIBRARIES,
  type CompatI18nLibrary,
  detectCompatI18nLibraries,
  detectPackageManager,
  findLockFileDir,
  hasLintTooling,
  installPackages,
  isVersionedPackageManager,
  LOCK_FILE_PACKAGE_MANAGERS,
  PACKAGE_MANAGERS,
  type PackageManager,
} from './init/utils/packageManager';
export {
  hasPrettier,
  PRETTIER_CONFIG_FILES,
} from './init/utils/prettierConfig';
export { hasUrlRoutingFramework } from './init/utils/urlRoutingFramework';
export * from './installLSP';
export * from './installMCP/installMCP';
export * from './installSkills/index';
export * from './listDictionariesPath';
export * from './listGitFiles';
export * from './listProjects';
export * from './logConfigDetails';
export * from './prepareIntlayer';
export {
  detectProjectFramework,
  type ProjectFramework,
} from './scan/detection/detectProjectFramework';
export * from './writeContentDeclaration';
