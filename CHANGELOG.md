# Changelog

All notable changes to esphome-common.

## v1.2.0 — 2026-12-11

### Added
- `victron/`: a web page for Victron devices, adapted from [KinDR007/VictronMPPT-ESPHOME](https://github.com/KinDR007/VictronMPPT-ESPHOME) (`web/`, dev branch, MIT). Changes: it recognizes the entity names `PV V`, `Battery V` and `Battery SoC`, shows the SoC gauge for MPPT chargers, and builds one card per `web_server` sorting group. Devices opt in by overriding `js_include` and `css_include`; every other device keeps the shared page and theme.

## v1.1.0 — 2026-12-10

### Changed
- The theme file is now `theme.css`, with a neutral header name (`--theme-brand-name: "ESPHOME"`) you can set to your own, and `--theme-` CSS variable names. `web_ui.yaml` includes `common/theme.css`. Copy `theme.css` into each Home Assistant's `common/` folder before reinstalling devices.
- File headers no longer carry a site name.

## v1.0.0 — 2026-12-08

### Added
- `web_ui.yaml`, the shared web server settings, with the login set to digest authentication (ESPHome's default from 2027.1).
- `system.yaml`: the shared System diagnostics block, with the IDs `restart_button`, `uptime_s`, `wifi_signal_db` and the sorting group `common_system`.
- The shared web UI theme.
