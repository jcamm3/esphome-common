# esphome-common

Shared ESPHome packages used by every jcamm3 ESPHome project: one web UI look and login, and one set of diagnostics. Change a file here, copy it to each Home Assistant, reinstall the devices, and the whole fleet updates.

**Version 1.5.0** · [Changelog](CHANGELOG.md) · Requires ESPHome 2026.9 or newer

## What's in it

| File | What it does |
|---|---|
| `web_ui.yaml` | Web server version 3, port 80, digest login (`web_user` / `web_pass`), and the shared web page (`ui/`) |
| `system.yaml` | The **Device** group (empty until a device puts its board controls there) and the **System** group: Status, Restart, Safe Mode, Uptime, Uptime (formatted), WiFi Signal, Internal Temperature, IP Address, Connected SSID, ESPHome Version |
| `ui/esphome-ui.js`, `ui/esphome-ui.css` | The shared web page every device serves (offline, about 7 kB), adapted from KinDR007's Victron page. See [Web page](#web-page). |
| `esphome_led_effects/` | LED effects for addressable LED strings, used by the scarecrow. Mostly from soundstorm/esphome_led_effects (GPL v3, not MIT); see its [README](esphome_led_effects/README.md). |
| `victron/victron-ui.js`, `victron/victron-ui.css` | KinDR007's Victron web page, plus the house tab icon and phone viewport (offline, about 8 kB), for devices that use the VictronMPPT-ESPHOME component. Opt-in per device, see below. |

## Getting Started

1. In each Home Assistant, create a `common/` folder inside the ESPHome config folder (`/config/esphome/common/`).
2. Copy `web_ui.yaml`, `system.yaml` and the `ui/` folder into it (and `victron/` for Victron devices, `esphome_led_effects/` for devices with LED effects).
3. Each device YAML loads the packages:

   ```yaml
   packages:
     web_ui: !include common/web_ui.yaml
     system: !include common/system.yaml
   ```

   The device keeps only its own `web_server: sorting_groups:` and must not define the System entities again.

## Web page

Every device that loads `web_ui.yaml` serves the same page, built from `ui/esphome-ui.js` and `ui/esphome-ui.css`. It keeps the look and layout of the Victron page below and works for any device:

- **Header:** device name, a green/red connection dot, and the rest of the `comment` as a subtitle.
- **Hero card:** a drawing for the device kind, a state chip (the first text sensor named `...State`, `...Status` or `...Mode`), and the device's first sorting group that has measurements, shown as big tiles with live charts. A `%` value becomes a ring gauge; on a tank the drawing follows it.
- **One card per sorting group**, in `sorting_weight` order, with switches, selects, number steppers and buttons.
- **Firmware update** (when the device has `ota: - platform: web_server`) and the **log**.

Choose the drawing by putting `ui:<kind>` at the start of `esphome: comment:`:

| Kind | For |
|---|---|
| `ui:tank` | Tank levels |
| `ui:cold` | Freezers, coolers |
| `ui:heat` | Dryers, heaters |
| `ui:air` | Fans, air pressure |
| `ui:pump` | Pumps, sumps |
| `ui:water` | Irrigation, flow |
| `ui:sound` | Sound and light devices |
| *(none)* | Generic device |

```yaml
esphome:
  comment: "ui:tank Water level monitor (XIAO ESP32-C6)"
```

To control what the hero card shows, give the group you want there the lowest `sorting_weight`.

### Group layout

Every device ends with the same three groups, after its own:

| Weight | Group | What goes in it |
|---|---|---|
| below 40 | the device's own groups | readings, controls and alerts for what the device does |
| 40 | **Settings** (defined by the device) | setpoints, thresholds, calibration, schedules, sizes |
| 45 | **Device** (`common_device`) | the board itself: power switch, OLED, onboard/status LED, buzzer, night mode, boot button |
| 50 | **System** (`common_system`) | uptime, Wi-Fi, IP address, ESPHome version, Restart, Safe Mode |

Give every entity a group. Any entity without one lands in an "Other readings", "Other controls" or "Other diagnostics" card at the end.

## Victron web page

`victron/` holds a copy of the web page from [KinDR007/VictronMPPT-ESPHOME](https://github.com/KinDR007/VictronMPPT-ESPHOME) (`web/` on the dev branch, commit 77cca33, MIT, see [`victron/LICENSE-KinDR007`](victron/LICENSE-KinDR007)). It shows a device picture, the main values with charts, an energy flow, Measurements / Settings / Diagnostics cards and the log. The only change is a small `head()` function at the end that sets the house tab icon and the phone viewport, as the shared page does. It finds the main values by entity name, so devices use KinDR007's names (`Panel power`, `Battery voltage`, `Battery current`, `Yield today`, ...), and it ignores sorting groups.

A device uses it by naming its type in `comment` and overriding two lines:

```yaml
esphome:
  comment: "victron:mppt"   # mppt, bmv, inverter, orion or charger

web_server:
  js_include: "common/victron/victron-ui.js"
  css_include: "common/victron/victron-ui.css"
```

Copy the `victron/` folder into `common/` along with the other files. The login and port still come from `web_ui.yaml`. To update the page, copy `web/victron-ui.js` and `web/victron-ui.css` from KinDR007's repository over these files, then copy the `head()` function and its `head();` call back in from `ui/esphome-ui.js`.

## IDs other configs can use

| ID | Entity |
|---|---|
| `restart_button` | Restart button (for example, from a physical button's `on_press`) |
| `uptime_s` | Uptime sensor, in seconds |
| `wifi_signal_db` | WiFi Signal sensor, in dBm |
| `common_device` | The Device sorting group (weight 45), for controls of the board itself: power switch, OLED, onboard/status LED, buzzer, night mode, boot button |
| `common_system` | The System sorting group (weight 50), for device entities that belong there |

## License

MIT — see [LICENSE](LICENSE). © 2025–2026 John Camm

The files in `victron/` (MIT, KinDR007) and `esphome_led_effects/` (mostly GPL v3, soundstorm) keep their own licenses; see each folder.
