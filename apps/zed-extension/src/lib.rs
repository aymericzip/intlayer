use std::{collections::HashMap, fs};

use zed_extension_api::{
    self as zed, ContextServerId, LanguageServerId, Project, Result,
    settings::{CommandSettings, LspSettings},
};

const STDIO_FLAG: &str = "--stdio";

/// An npm package the extension installs and runs with Zed's Node.js.
struct NpmServer {
    package_name: &'static str,
    /// Entry script, relative to the extension directory.
    script_path: &'static str,
}

const LANGUAGE_SERVER: NpmServer = NpmServer {
    package_name: "@intlayer/lsp",
    script_path: "node_modules/@intlayer/lsp/dist/esm/index.mjs",
};

const CONTEXT_SERVER: NpmServer = NpmServer {
    package_name: "@intlayer/mcp",
    script_path: "node_modules/@intlayer/mcp/dist/esm/server/stdio.mjs",
};

impl NpmServer {
    fn is_installed(&self) -> bool {
        fs::metadata(self.script_path).is_ok_and(|stat| stat.is_file())
    }

    /// Installs or updates the package and returns the absolute path of its
    /// entry script. Keeps the installed version when the registry is
    /// unreachable.
    fn ensure_installed(&self, language_server_id: Option<&LanguageServerId>) -> Result<String> {
        let report_status = |status: zed::LanguageServerInstallationStatus| {
            if let Some(language_server_id) = language_server_id {
                zed::set_language_server_installation_status(language_server_id, &status);
            }
        };

        report_status(zed::LanguageServerInstallationStatus::CheckingForUpdate);

        match zed::npm_package_latest_version(self.package_name) {
            Ok(version) => {
                let installed_version = zed::npm_package_installed_version(self.package_name)?;

                if !self.is_installed() || installed_version.as_ref() != Some(&version) {
                    report_status(zed::LanguageServerInstallationStatus::Downloading);
                    let install_result = zed::npm_install_package(self.package_name, &version);

                    if !self.is_installed() {
                        return Err(install_result.err().unwrap_or_else(|| {
                            format!(
                                "installed {} but {} is missing",
                                self.package_name, self.script_path
                            )
                        }));
                    }
                }
            }
            // Offline: keep using the installed server
            Err(_) if self.is_installed() => {}
            Err(error) => return Err(error),
        }

        report_status(zed::LanguageServerInstallationStatus::None);

        Ok(std::env::current_dir()
            .map_err(|error| error.to_string())?
            .join(self.script_path)
            .to_string_lossy()
            .into_owned())
    }
}

/// The command `lsp.intlayer-lsp.binary` overrides the language server with.
fn command_from_settings(
    command_settings: Option<CommandSettings>,
    default_arguments: Vec<String>,
) -> Option<zed::Command> {
    let command_settings = command_settings?;

    Some(zed::Command {
        command: command_settings.path?,
        args: command_settings.arguments.unwrap_or(default_arguments),
        env: environment_from_settings(command_settings.env),
    })
}

fn environment_from_settings(
    environment: Option<HashMap<String, String>>,
) -> Vec<(String, String)> {
    environment
        .map(|variables| variables.into_iter().collect())
        .unwrap_or_default()
}

struct IntlayerExtension {
    /// Script path of the language server once installed this session.
    language_server_script: Option<String>,
    /// Script path of the MCP server once installed this session.
    context_server_script: Option<String>,
}

impl zed::Extension for IntlayerExtension {
    fn new() -> Self {
        Self {
            language_server_script: None,
            context_server_script: None,
        }
    }

    fn language_server_command(
        &mut self,
        language_server_id: &LanguageServerId,
        worktree: &zed::Worktree,
    ) -> Result<zed::Command> {
        let binary_settings = LspSettings::for_worktree(language_server_id.as_ref(), worktree)
            .ok()
            .and_then(|lsp_settings| lsp_settings.binary);

        // `lsp.intlayer-lsp.binary.path` runs a custom server, such as a
        // local build
        let environment = environment_from_settings(
            binary_settings
                .as_ref()
                .and_then(|binary| binary.env.clone()),
        );
        let server_arguments = binary_settings
            .as_ref()
            .and_then(|binary| binary.arguments.clone())
            .unwrap_or_else(|| vec![STDIO_FLAG.to_string()]);

        if let Some(command) = command_from_settings(binary_settings, server_arguments.clone()) {
            return Ok(command);
        }

        let script_path = match &self.language_server_script {
            Some(script_path) if LANGUAGE_SERVER.is_installed() => script_path.clone(),
            _ => LANGUAGE_SERVER.ensure_installed(Some(language_server_id))?,
        };
        self.language_server_script = Some(script_path.clone());

        Ok(zed::Command {
            command: zed::node_binary_path()?,
            args: [vec![script_path], server_arguments].concat(),
            env: environment,
        })
    }

    fn context_server_command(
        &mut self,
        _context_server_id: &ContextServerId,
        _project: &Project,
    ) -> Result<zed::Command> {
        let script_path = match &self.context_server_script {
            Some(script_path) if CONTEXT_SERVER.is_installed() => script_path.clone(),
            _ => CONTEXT_SERVER.ensure_installed(None)?,
        };
        self.context_server_script = Some(script_path.clone());

        // Zed starts stdio context servers in the project root, where the MCP
        // CLI tools look for the Intlayer configuration
        Ok(zed::Command {
            command: zed::node_binary_path()?,
            args: vec![script_path],
            env: Vec::new(),
        })
    }
}

zed::register_extension!(IntlayerExtension);
