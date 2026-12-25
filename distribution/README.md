# Cexer Computer Use installer

Extract the whole ZIP before running it. The slim package contains the cexer fork service, locked dependencies, skill, Windows native helper and the complete Mac helper bundle. Node.js 20+ must already be installed; it is not bundled. Demo images/videos, credentials, model weights, checkout paths and client authentication are not included.

Windows: run `install.cmd` (all three clients), or pass options such as `--clients codex,claude,opencode`. Existing clients must be installed and authenticated separately. Restart or reconnect their MCP tools afterward.

macOS: Apple Silicon, macOS 14+ and existing Node 20+ are required. Run `sh install.sh`. The package extracts the unmodified, signed upstream helper bundle and verifies its signature; no Xcode, Swift compilation, quarantine removal or re-signing is used. Normal Accessibility/Screen Recording consent is still required. Intel Macs are not supported by this artifact. Windows validation does not establish Mac success; validate it on the target Mac before rollout. Linux native desktop control is not supported.

Advanced options: `--install-dir <empty-directory>`, `--profile-root <user-profile-root>`, `--vision-base-url <OpenAI-compatible-v1-URL>`, `--vision-model <name>`, `--vision-key-file <local-secret-file>`. Vision options are optional for UIA and conversation-model screenshot operation; native locate_click requires a configured vision endpoint. Keys are read only from the recipient's local file and are never bundled.

For isolated macOS client tests, keep the real user `HOME`: the native helper uses that user's socket directory. Select separate client configuration with `CODEX_HOME`, `CLAUDE_CONFIG_DIR` and `XDG_CONFIG_HOME` as appropriate. Replacing `HOME` can make the JavaScript service and native helper resolve different sockets. These variables belong to the test process, not global configuration.

Unregister using `install.cmd --uninstall` or `sh install.sh --uninstall`, with the same `--profile-root` if one was used. The uninstaller removes the Mars registrations and skill, retaining payload and timestamped configuration backups. It does not uninstall other MCPs or client applications. Do not change an unrelated server named mars; remove or rename it before installation.

Verification must use the installed path, not a source checkout: confirm all three clients connect, invoke the installed skill, operate a synthetic test window, verify actual GUI effects, then test unregistration. Do not distribute to further devices until the designated pilot reports success for this exact version and SHA256.
