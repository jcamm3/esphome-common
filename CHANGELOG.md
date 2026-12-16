# Changelog

All notable changes to esphome-common.

## v2.12.0 — 2026-12-15

### Added
- `time.yaml`: the shared SNTP clock (`sntp_time`, public NTP pool, `timezone` substitution, default America/New_York). Seven devices used the same block; they now load this file and add their own triggers with `!extend sntp_time`.
- `deploy-esphome.ps1` copies `time.yaml` with the other shared files.

## v2.11.0 — 2026-12-15

### Added
- `system.yaml` sets `wifi: reboot_timeout: 0s` for every device: a device no longer reboots after 15 minutes without Wi-Fi (which reset its outputs and timers). Five devices already set it themselves; the other eight now get it too.
- `system.yaml` sets `esphome: min_version: 2026.9.0`, so an older ESPHome refuses to build rather than failing part-way. Devices drop their own, older `min_version` lines.

## v2.10.0 — 2026-12-15

### Removed
- `test_mode.yaml` (the shared Test Mode and Test card). Only cooler-monitor used it, and its Power Switch bench mode now does the same job. Copies left in a Home Assistant's `common/` folder are unused and can be deleted. The web page still folds any group weighted 90 or more.

## v2.9.0 — 2026-12-14

### Added
- **Logging** in `system.yaml`, the same on every device: compiled at DEBUG, shown from INFO after each restart (`initial_level`). A device can set its own `initial_level` or `level`.
- **Log Level** select in Diagnostics (ESPHome's logger select): change what the log shows while the device runs, up to the compiled level. Back to the start level at every restart.

## v2.8.0 — 2026-12-13

### Changed
- Web page: a sorting group weighted **90 or more** is a folded card, closed until its title is clicked, like Firmware update and Log, and comes after Firmware update. A folded card you open stays open when the page redraws.
- `test_mode.yaml`: the **Test** card moves to weight 95, so it is folded and sits between Firmware update and Log instead of between Board I/O and Diagnostics.

## v2.7.0 — 2026-12-13

### Added
- `test_mode.yaml`: the shared **Test Mode** select (Off / Manual Relays / Simulated Readings), first row of a new **Test** card (sorting weight 48, between Board I/O and Diagnostics). It is Off at every boot and turns itself Off after `test_mode_minutes` (default 30). A **Test Mode On** alert is on while it is on. Each device defines what the settings mean in its `test_mode_changed` script and reads `id(test_mode_index)`. See the README's Test Mode section.

## v2.6.1 — 2026-12-12

### Changed
- README group layout: the `Alerts` group holds only the alerts themselves (on/off sensor faults, alarms and alerts). Their limits go in Settings, and their sound and LED controls in Device.

## v2.6.0 — 2026-12-12

### Added
- `power.yaml`: the shared **Power Switch**, first row of Controls. Off pauses the device, on puts it back as it was; it starts on for a new board and remembers its setting across reboots. Each device defines what pausing means in its `power_off` and `power_on` scripts. See the README's Power Switch section.

## v2.5.0 — 2026-12-12

### Changed
- `system.yaml` sets `api: reboot_timeout: 0s`, so no device reboots when Home Assistant is unreachable. ESPHome's default rebooted after 15 minutes without Home Assistant, which reset relays and outputs. It merges with each device's own `api:` block.

## v2.4.0 — 2026-12-12

### Fixed
- Web page: long text values no longer run past the card edge. A text value over 32 characters (a summary or message) gets its own full-width line under its name and wraps; shorter text stays on the right and wraps there if needed.

## v2.3.0 — 2026-12-12

### Added
- Web page: every number setting shows its allowed range in small text under its name (for example "Range 35–45 °F"), taken from the entity's `min_value` / `max_value`. A value that stops at a limit is now clearly a set limit.

## v2.2.0 — 2026-12-12

### Changed
- `system.yaml`: **Version** replaces ESPHome Version in Diagnostics. It shows the device repo's version from `esphome: project: version:` (for example `2.3.0`), or `not set` on a device without one. Home Assistant's device page still shows the ESPHome version.

### Upgrading
- Delete the old ESPHome Version entity from each device in Home Assistant once its new firmware is installed.

## v2.1.0 — 2026-12-11

### Removed
- `system.yaml`: Uptime (formatted) and Connected SSID. Uptime remains, and the web page now shows it as "3d 4h". Status stays (Home Assistant dashboards use it).

### Upgrading
- Delete the two entities from each device in Home Assistant once its new firmware is installed.

## v2.0.0 — 2026-12-11

### Changed (breaking)
- `system.yaml` defines five core groups every device uses: **Measurements** (10), **Controls** (20), **Settings** (30), **Device** (40) and **Diagnostics** (50), plus an optional **Board I/O** (45) for spare relays and inputs. Devices add their own groups only between them (README: Group layout).
- The **System** group is gone: Restart and Safe Mode are in Device, the read-outs (Status, Uptime, WiFi Signal, Internal Temperature, IP Address, Connected SSID, ESPHome Version) in Diagnostics.
- `common_system` is renamed `common_diagnostics`. Devices that reference `common_system` must be updated together with this release; every jcamm3 device repo is.

## v1.5.0 — 2026-12-11

### Added
- `system.yaml`: a **Device** sorting group (`common_device`, weight 45) for controls of the board itself, shown between the device's Settings (weight 40) and System (50). README documents the group layout.

### Changed
- Web page: entities without a sorting group land in "Other readings", "Other controls" or "Other diagnostics" cards; the old "Settings" fallback card duplicated each device's own Settings group.

## v1.4.0 — 2026-12-11

### Added
- `esphome_led_effects/`: LED effects for addressable LED strings, moved here so they are shared like the other common files. 12 are unmodified from soundstorm/esphome_led_effects (GPL v3, license in the folder); 7 are not from that repository. Devices include them from `common/esphome_led_effects/effects/`.

## v1.3.3 — 2026-12-11

### Changed
- The System group is named `System` (no `📊` icon), matching the device section headers, which no longer have emoji icons.

## v1.3.2 — 2026-12-11

### Fixed
- The Victron page (`victron/`) also sets the house tab icon and the phone viewport, through the same small `head()` function as the shared page. Otherwise unchanged from KinDR007's page.

## v1.3.1 — 2026-12-11

### Fixed
- The shared page sets the white house tab icon, as ESPHome's stock page does; tabs showed a globe after the switch to the new page.
- The shared page sets the phone viewport, so it uses the phone layout instead of a shrunken desktop page.

## v1.3.0 — 2026-12-11

### Added
- `ui/esphome-ui.js` and `ui/esphome-ui.css`: one web page for every device, built on the Victron page's look and layout (KinDR007, MIT). It shows a hero card with the device's main group as tiles with charts, one card per sorting group with controls, firmware update and the log. `ui:<kind>` in `esphome: comment:` picks the device drawing.

### Changed
- `victron/` is now KinDR007's web page unmodified (dev branch, commit 77cca33). The 1.2.0 changes (jcamm3 entity names, MPPT SoC gauge, sorting-group cards) are removed; the solar monitors (v2.0.0) use KinDR007's entity names instead.
- `web_ui.yaml` serves the new page instead of ESPHome's stock v3 page. The page is fully offline, icons included.

### Removed
- `theme.css`, and the download of ESPHome's `webserver-v3.min.js`. Neither is needed any more; delete them from each Home Assistant's `common/` folder.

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
