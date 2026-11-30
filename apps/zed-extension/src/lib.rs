use std::fs;

use zed_extension_api::{self as zed, LanguageServerId, Result, settings::LspSettings};

const PACKAGE_NAME: &str = "@intlayer/lsp";
const SERVER_PATH: &str = "node_modules/@intlayer/lsp/dist/esm/index.mjs";
const STDIO_FLAG: &str = "--stdio";

struct IntlayerExtension {
    did_find_server: bool,
}

impl IntlayerExtension {
    fn server_exists(&self) -> bool {
        fs::metadata(SERVER_PATH).is_ok_and(|stat| stat.is_file())
    }

    /// Installs or updates `@intlayer/lsp` in the extension directory and
    /// returns the server script path, relative to that directory.
    fn server_script_path(&mut self, language_server_id: &LanguageServerId) -> Result<String> {
        if self.did_find_server && self.server_exists() {
            return Ok(SERVER_PATH.to_string());
        }

        zed::set_language_server_installation_status(
            language_server_id,
            &zed::LanguageServerInstallationStatus::CheckingForUpdate,
        );

        let version = match zed::npm_package_latest_version(PACKAGE_NAME) {
            Ok(version) => version,
            Err(_) if self.server_exists() => {
                // Offline: keep using the installed server.
                self.did_find_server = true;
                return Ok(SERVER_PATH.to_string());
            }
            Err(error) => return Err(error),
        };

        if !self.server_exists()
            || zed::npm_package_installed_version(PACKAGE_NAME)?.as_ref() != Some(&version)
        {
            zed::set_language_server_installation_status(
                language_server_id,
                &zed::LanguageServerInstallationStatus::Downloading,
            );
            let install_result = zed::npm_install_package(PACKAGE_NAME, &version);
            if !self.server_exists() {
                return Err(install_result.err().unwrap_or_else(|| {
                    format!("installed {PACKAGE_NAME} but {SERVER_PATH} is missing")
                }));
            }
        }

        self.did_find_server = true;
        Ok(SERVER_PATH.to_string())
    }
}

impl zed::Extension for IntlayerExtension {
    fn new() -> Self {
        Self {
            did_find_server: false,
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
        let environment: Vec<(String, String)> = binary_settings
            .as_ref()
            .and_then(|binary| binary.env.clone())
            .map(|variables| variables.into_iter().collect())
            .unwrap_or_default();
        let custom_arguments = binary_settings
            .as_ref()
            .and_then(|binary| binary.arguments.clone());
        let server_arguments = custom_arguments.unwrap_or_else(|| vec![STDIO_FLAG.to_string()]);

        // `lsp.intlayer-lsp.binary.path` runs a custom server, such as a
        // project-local `node_modules/.bin/intlayer-lsp` or a local build.
        if let Some(path) = binary_settings.and_then(|binary| binary.path) {
            return Ok(zed::Command {
                command: path,
                args: server_arguments,
                env: environment,
            });
        }

        let script_path = std::env::current_dir()
            .map_err(|error| error.to_string())?
            .join(self.server_script_path(language_server_id)?)
            .to_string_lossy()
            .into_owned();

        Ok(zed::Command {
            command: zed::node_binary_path()?,
            args: [vec![script_path], server_arguments].concat(),
            env: environment,
        })
    }
}

zed::register_extension!(IntlayerExtension);
