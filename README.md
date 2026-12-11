# esphome-common

Shared ESPHome packages used by every jcamm3 ESPHome project: one web UI look and login, and one set of diagnostics. Change a file here, copy it to each Home Assistant, reinstall the devices, and the whole fleet updates.

**Version 1.2.0** · [Changelog](CHANGELOG.md) · Requires ESPHome 2026.9 or newer

## What's in it

| File | What it does |
|---|---|
| `web_ui.yaml` | Web server version 3, port 80, digest login (`web_user` / `web_pass`), and the offline theme and front end |
| `system.yaml` | The **📊 System** group: Status, Restart, Safe Mode, Uptime, Uptime (formatted), WiFi Signal, Internal Temperature, IP Address, Connected SSID, ESPHome Version |
| `theme.css` | Web UI theme (dark slate, steel-blue accent), embedded in each device's flash. Set the header text in `--theme-brand-name`. |
| `victron/victron-ui.js`, `victron/victron-ui.css` | Victron web page (offline, about 8 kB) for devices that use the VictronMPPT-ESPHOME component. Opt-in per device, see below. |
| `webserver-v3.min.js` | ESPHome's v3 web UI script, embedded so the page works without internet. **Not in this repo**; download it (below). |

## Getting Started

1. In each Home Assistant, create a `common/` folder inside the ESPHome config folder (`/config/esphome/common/`).
2. Copy `web_ui.yaml`, `system.yaml` and `theme.css` into it. Optionally change `--theme-brand-name` at the top of `theme.css` to the name you want in the header bar.
3. Download the v3 web UI script into the same folder. In **PowerShell**:

   ```powershell
   Invoke-WebRequest https://oi.esphome.io/v3/www.js -OutFile webserver-v3.min.js
   ```

   Check that the file starts with JavaScript, not an HTML error page.
4. Each device YAML loads the packages:

   ```yaml
   packages:
     web_ui: !include common/web_ui.yaml
     system: !include common/system.yaml
   ```

   The device keeps only its own `web_server: sorting_groups:` and must not define the System entities again.

## Victron web page

`victron/` holds a web page for Victron devices, adapted from [KinDR007/VictronMPPT-ESPHOME](https://github.com/KinDR007/VictronMPPT-ESPHOME) (`web/` on the dev branch, MIT, see [`victron/LICENSE-KinDR007`](victron/LICENSE-KinDR007)). It shows a device picture, the main values with charts, an energy flow, a card per `web_server` sorting group and the log, and keeps KinDR007's colors and layout. Changes from the original: it recognizes the names `PV V`, `Battery V` and `Battery SoC`, shows the SoC gauge for MPPT chargers, and groups entities by their sorting groups.

A device uses it by overriding two lines next to its `sorting_groups:` and naming its type in `comment`:

```yaml
esphome:
  comment: "victron:mppt ..."   # mppt, bmv, inverter, orion or charger

web_server:
  js_include: "common/victron/victron-ui.js"
  css_include: "common/victron/victron-ui.css"
  sorting_groups:
    - ...
```

Copy the `victron/` folder into `common/` along with the other files. The login and port still come from `web_ui.yaml`.

## IDs other configs can use

| ID | Entity |
|---|---|
| `restart_button` | Restart button (for example, from a physical button's `on_press`) |
| `uptime_s` | Uptime sensor, in seconds |
| `wifi_signal_db` | WiFi Signal sensor, in dBm |
| `common_system` | The System sorting group, for device entities that belong there |

## License

MIT — see [LICENSE](LICENSE). © 2025–2026 John Camm
