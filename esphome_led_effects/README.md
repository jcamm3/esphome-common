# LED effects

ESPHome `addressable_lambda` light effects, included by devices with addressable LED strings (for example the scarecrow):

```yaml
light:
  - platform: ...
    effects:
      - !include common/esphome_led_effects/effects/fire.yaml
```

## Sources and licenses

These files are **not** under esphome-common's MIT license.

- From [soundstorm/esphome_led_effects](https://github.com/soundstorm/esphome_led_effects) (commit 14e131e), unmodified, GNU GPL v3 (see [`LICENSE-soundstorm`](LICENSE-soundstorm)): `bluez`, `candy_cane`, `christmas`, `fire`, `fireplace`, `flames`, `lightning`, `policeall`, `vesuvius`, `wheel_of_color`, `wipe_in`, `wipe_out`.
- Not part of soundstorm's repository: `amber`, `bluescan`, `breathing`, `christmas2`, `eighties`, `nightlight`, `rgb_breathing`.
