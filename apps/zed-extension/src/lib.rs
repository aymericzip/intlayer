use std::fs;

use zed_extension_api::{self as zed, LanguageServerId, Result};

const PACKAGE_NAME: &str = "@intlayer/lsp";
const SERVER_PATH: &str = "node_modules/@intlayer/lsp/dist/esm/index.mjs";

struct IntlayerExtension {
    did_find_server: bool,
}

impl IntlayerExtension {
    fn server_exists(&self) -> bool {
        fs::metadata(SERVER_PATH).is_ok_and(|stat| stat.is_file())
    }

    fn server_script_path(&mut self, id: &LanguageServerId) -> Result<String> {
        if self.did_find_server && self.server_exists() {
            return Ok(SERVER_PATH.to_string());
        }

        zed::set_language_server_installation_status(
            id,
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
                id,
                &zed::LanguageServerInstallationStatus::Downloading,
            );
            let result = zed::npm_install_package(PACKAGE_NAME, &version);
            if !self.server_exists() {
                return Err(result.err().unwrap_or_else(|| {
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
        id: &LanguageServerId,
        _worktree: &zed::Worktree,
    ) -> Result<zed::Command> {
        let script = self.server_script_path(id)?;

        Ok(zed::Command {
            command: zed::node_binary_path()?,
            args: vec![
                std::env::current_dir()
                    .map_err(|e| e.to_string())?
                    .join(script)
                    .to_string_lossy()
                    .into_owned(),
                "--stdio".into(),
            ],
            env: Vec::new(),
        })
    }
}

zed::register_extension!(IntlayerExtension);
