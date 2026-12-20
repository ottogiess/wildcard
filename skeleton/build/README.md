# Build resources

Files used by electron-builder when creating installers. Nothing here is bundled as code.

| File                     | Purpose                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `icon.png`               | App icon, 1024×1024 PNG. electron-builder generates `.icns` and `.ico` from it. Without it, the default Electron icon is used. |
| `icon.icns` / `icon.ico` | Optional hand-made platform icons; used instead of `icon.png` if present.                                                      |
| `entitlements.mac.plist` | macOS hardened-runtime entitlements (required for notarization).                                                               |
| `background.png`         | Optional DMG window background.                                                                                                |
| `installer.nsh`          | Optional NSIS script hooks for the Windows installer.                                                                          |
