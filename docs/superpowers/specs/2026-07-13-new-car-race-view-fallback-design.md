# New Car Race View Fallback Design

## Goal

Stop newly added cars from showing sideways garage artwork during legacy races. Until dedicated race sprites are available, every affected car must use an existing overhead/rear race image that points toward the road ahead.

## Scope

The fallback applies only to the legacy race renderer. Garage cards, opponent selection, vehicle stats, physics, and the 3D race remain unchanged.

Affected cars:

- `jaguarcx75`
- `tomahawk`
- `panther`
- `hellcat`
- `viper`
- `silverghost`

## Temporary Mapping

Use the closest available race-view asset by body type and color:

| Car | Temporary race asset |
| --- | --- |
| `jaguarcx75` | `assets/cars/jaguarcx75-race-top.png` |
| `tomahawk` | `assets/cars/porsche-rear.png` |
| `panther` | `assets/cars/wrangler-rear.png` |
| `hellcat` | `assets/cars/gtr-rear.png` |
| `viper` | `assets/cars/ferrari-rear.png` |
| `silverghost` | `assets/cars/benzsedan-rear.png` |

These are deliberate temporary aliases. Correct race perspective takes priority over exact model identity for this fallback.

## Rendering

Add all six cars to `RACE_REAR_IMAGES` using the normal `300 x 450` race-image frame. This makes `setupRacer` apply the existing `rear-view` path, perspective scaling, upright orientation, and exhaust placement. Remove the current Jaguar perspective-photo and Hellcat side-photo mappings.

Do not copy or rename existing assets. Dedicated sprites can replace individual paths later without changing rendering behavior.

## Verification

Add a parameterized legacy-race browser test that starts a race with each affected car and verifies:

1. The racer uses the `rear-view` rendering path.
2. The image path matches the temporary mapping.
3. No affected car falls back to the garage-side `car-photo` renderer.

Capture rendered screenshots for the six cars and inspect them at desktop and mobile viewport sizes to confirm that they point forward, remain inside the lane, and do not overlap surrounding UI.
