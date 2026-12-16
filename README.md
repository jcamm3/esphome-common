# esphome-common

Shared ESPHome packages used by every jcamm3 ESPHome project: one web UI look and login, and one set of diagnostics. Change a file here, copy it to each Home Assistant, reinstall the devices, and the whole fleet updates.

**Version 2.12.0** · [Changelog](CHANGELOG.md) · Requires ESPHome 2026.9 or newer

## What's in it

| File | What it does |
|---|---|
| `web_ui.yaml` | Web server version 3, port 80, digest login (`web_user` / `web_pass`), and the shared web page (`ui/`) |
| `system.yaml` | The core web page groups (see [Group layout](#group-layout)) and the shared System entities: Status, Restart, Safe Mode, Uptime, WiFi Signal, Internal Temperature, IP Address, Version (the device repo's `project: version`), and the shared logging: compiled at DEBUG, shown from INFO, with a **Log Level** select in Diagnostics (see [Logging](#logging)). It also sets `esphome: min_version: 2026.9.0` and `reboot_timeout: 0s` for `api:` and `wifi:`, so a device keeps running through Home Assistant and Wi-Fi outages |
| `power.yaml` | The shared **Power Switch**, first row of Controls: off pauses the device, on puts it back as it was. The device defines what that means in two scripts, `power_off` and `power_on`. See [Power Switch](#power-switch). |
| `time.yaml` | The shared clock: SNTP from the public NTP pool, id `sntp_time`, time zone from the `timezone` substitution (default America/New_York). A device adds its own triggers with `!extend sntp_time`. See [Clock](#clock). |
| `ui/esphome-ui.js`, `ui/esphome-ui.css` | The shared web page every device serves (offline, about 7 kB), adapted from KinDR007's Victron page. See [Web page](#web-page). |
| `esphome_led_effects/` | LED effects for addressable LED strings, used by the scarecrow. Mostly from soundstorm/esphome_led_effects (GPL v3, not MIT); see its [README](esphome_led_effects/README.md). |
| `victron/victron-ui.js`, `victron/victron-ui.css` | KinDR007's Victron web page, plus the house tab icon and phone viewport (offline, about 8 kB), for devices that use the VictronMPPT-ESPHOME component. Opt-in per device, see below. |

## Getting Started

1. In each Home Assistant, create a `common/` folder inside the ESPHome config folder (`/config/esphome/common/`).
2. Copy `web_ui.yaml`, `system.yaml`, `power.yaml`, `time.yaml` and the `ui/` folder into it (and `victron/` for Victron devices, `esphome_led_effects/` for devices with LED effects).
3. Each device YAML loads the packages:

   ```yaml
   packages:
     web_ui: !include common/web_ui.yaml
     system: !include common/system.yaml
     power: !include common/power.yaml     # optional: the shared Power Switch
     time: !include common/time.yaml       # optional: the shared SNTP clock
   ```

   The device keeps only its own `web_server: sorting_groups:` and must not define the System entities again.

## Web page

Every device that loads `web_ui.yaml` serves the same page, built from `ui/esphome-ui.js` and `ui/esphome-ui.css`. It keeps the look and layout of the Victron page below and works for any device:

- **Header:** device name, a green/red connection dot, and the rest of the `comment` as a subtitle.
- **Hero card:** a drawing for the device kind, a state chip (the first text sensor named `...State`, `...Status` or `...Mode`), and the device's first sorting group that has measurements, shown as big tiles with live charts. A `%` value becomes a ring gauge; on a tank the drawing follows it.
- **One card per sorting group**, in `sorting_weight` order, with switches, selects, number steppers and buttons. Groups weighted 90 or more are folded and come after Firmware update.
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

`system.yaml` defines the core groups. Every device uses them, in this order; a card with no entities is not shown:

| Weight | Group | ID | What goes in it |
|---|---|---|---|
| 10 | **Measurements** | `common_measurements` | readings, states, alarms. The top card's tiles are its first readings, so give the main values the lowest entity `sorting_weight`. |
| 20 | **Controls** | `common_controls` | what you operate day to day: the Power Switch (first row), relays, valves, start/stop, sounds |
| 30 | **Settings** | `common_settings` | setpoints, thresholds, calibration, schedules, sizes |
| 40 | **Device** | `common_device` | the board itself: OLED, onboard/status LED, buzzer, night mode, boot button, Restart, Safe Mode |
| 45 | **Board I/O** | `common_board_io` | optional: spare relays and inputs on the board, not used by the device |
| 50 | **Diagnostics** | `common_diagnostics` | uptime, Wi-Fi, IP, repo version, internal temperature, raw sensor values, calibration read-backs |

The page always ends with **Firmware update** and **Log**, both folded until their title is clicked. A device group weighted **90 or more** is folded the same way and goes between them, for rarely used tools.

A device may add its own group when a core card would pass about 12 entries and part of it is a topic of its own, or for alerts. Define it in the device YAML with a weight just after the core group it comes from:

| Weight | Typical device groups |
|---|---|
| 15 | after Measurements: `Alerts` (only the alerts themselves: on/off sensor faults, alarms and alerts; their limits go in **Settings**, their sound and LED controls in **Device**), topic groups such as `Drying` or `Water Usage` |
| 25 | after Controls: `Zones`, `Sample Checks`, `Sound Effects` |
| 35 | after Settings: `Schedules` |

Plain names, no emoji icons, never a core group's name. Give every entity a group; any entity without one lands in an "Other readings", "Other controls" or "Other diagnostics" card at the end.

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

## Logging

`system.yaml` sets the same logging on every device:

```yaml
logger:
  level: DEBUG          # compiled in: the most detail the device can ever show
  initial_level: INFO   # shown after each restart
```

- **Log Level** in Diagnostics changes what is shown while the device runs, from NONE up to the compiled level. It goes back to `initial_level` at every restart.
- A device that should start quieter or louder sets its own `initial_level` (for example `WARN`, or `DEBUG` for the Victron devices' HEX messages); its own `logger:` keys win over the shared ones.
- Since ESPHome 2026.4, sensor readings are logged at VERBOSE. To see them, set `level: VERBOSE` in that device's YAML while debugging, then remove it.

## IDs other configs can use

| ID | Entity |
|---|---|
| `restart_button` | Restart button (for example, from a physical button's `on_press`) |
| `uptime_s` | Uptime sensor, in seconds |
| `wifi_signal_db` | WiFi Signal sensor, in dBm |
| `sntp_time` | The SNTP clock, from `time.yaml` |
| `common_measurements`, `common_controls`, `common_settings`, `common_device`, `common_board_io`, `common_diagnostics` | The core sorting groups (see [Group layout](#group-layout)) |

## License

MIT — see [LICENSE](LICENSE). © 2025–2026 John Camm

The files in `victron/` (MIT, KinDR007) and `esphome_led_effects/` (mostly GPL v3, soundstorm) keep their own licenses; see each folder.

## Power Switch

`power.yaml` adds **Power Switch** as the first row of Controls. It is the same on every device:

- **Off pauses the device.** Alerts and the buzzer go quiet, displays and outputs turn off, and the status LED shows red where the board has a colour LED. Readings keep reporting, so Home Assistant history has no gaps.
- **On puts it back as it was.** What was on before (outputs, LEDs, the display) comes back on.
- It starts **on** for a new or wiped board, then remembers its last setting across reboots and power cuts.

Each device defines what pausing means for it in two scripts:

```yaml
script:
  - id: power_off      # silence alerts, turn things off, LED red
    then:
      - lambda: |-
          if (!id(power_saved_pending)) {          # save what was on, once
            id(power_saved) = id(oled_display_sw).state ? 1 : 0;
            id(power_saved_pending) = true;
          }
      - switch.turn_off: oled_display_sw
  - id: power_on       # put back what power_off saved
    then:
      - lambda: |-
          if (!id(power_saved_pending)) return;
          id(power_saved_pending) = false;
          if (id(power_saved) & 1) id(oled_display_sw).turn_on();
```

`power_saved` (one bit per item) and `power_saved_pending` are kept across reboots. The pending flag means a reboot while paused keeps what was saved, and an old snapshot is never replayed on a later boot. Device logic that must stop while paused (alerts, control loops, schedules) checks `id(power_switch).state`.

## Clock

`time.yaml` gives a device network time without Home Assistant: SNTP from `0/1/2.pool.ntp.org`, id `sntp_time`, in the time zone of the `timezone` substitution (default `America/New_York`). A device adds its own triggers with `!extend`, and can list an RTC chip next to it:

```yaml
time:
  - id: !extend sntp_time
    on_time_sync:
      - pcf8563.write_time: rtc_time   # keep the RTC right
  - platform: pcf8563
    id: rtc_time
    timezone: ${timezone}
    update_interval: never
```

Devices that take their time from Home Assistant (`platform: homeassistant`) don't load it.
