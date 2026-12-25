# Cexer Computer Use installer

Extract the whole ZIP before running it. The package contains the cexer fork service, locked dependencies, skill, Windows Node runtime and verified Windows native helper. It contains no credentials, model weights, checkout paths, client authentication or session data.

Windows: run `install.cmd` (all three clients), or pass options such as `--clients codex,claude,opencode`. Existing clients must be installed and authenticated separately. Restart or reconnect their MCP tools afterward.

macOS: Node 20+, Xcode command line tools and normal Accessibility/Screen Recording consent are required. Run `sh install.sh`. The package builds the included native helper locally with ad-hoc signing. Windows validation does not establish macOS success; validate it on the target Mac before rollout. Linux native desktop control is not supported by this version.

Advanced options: `--install-dir <empty-directory>`, `--profile-root <user-profile-root>`, `--vision-base-url <OpenAI-compatible-v1-URL>`, `--vision-model <name>`, `--vision-key-file <local-secret-file>`. Vision options are optional for UIA and conversation-model screenshot operation; native locate_click requires a configured vision endpoint. Keys are read only from the recipient's local file and are never bundled.

Unregister using `install.cmd --uninstall` or `sh install.sh --uninstall`, with the same `--profile-root` if one was used. The uninstaller removes the Mars registrations and skill, retaining payload and timestamped configuration backups. It does not uninstall other MCPs or client applications. Do not change an unrelated server named mars; remove or rename it before installation.

Verification must use the installed path, not a source checkout: confirm all three clients connect, invoke the installed skill, operate a synthetic test window, verify actual GUI effects, then test unregistration. Do not distribute to further devices until the designated pilot reports success for this exact version and SHA256.
