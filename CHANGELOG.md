# Changelog

All notable changes to esphome-common.

## v1.1.0 — 2026-12-10

### Changed
- The theme file is now `theme.css`, with a neutral header name (`--theme-brand-name: "ESPHOME"`) you can set to your own, and `--theme-` CSS variable names. `web_ui.yaml` includes `common/theme.css`. Copy `theme.css` into each Home Assistant's `common/` folder before reinstalling devices.
- File headers no longer carry a site name.

## v1.0.0 — 2026-12-08

### Added
- `web_ui.yaml`, the shared web server settings, with the login set to digest authentication (ESPHome's default from 2027.1).
- `system.yaml`: the shared System diagnostics block, with the IDs `restart_button`, `uptime_s`, `wifi_signal_db` and the sorting group `common_system`.
- The shared web UI theme.
