# Legacy Race Lane Stability Design

## Goal

Make the player's car predictable in the legacy race: holding only the throttle must never move the car into another lane.

## Behavior

- Left and right input are the only controls that can change the player's logical lane.
- Road curvature may change visual body lean, but must not change the logical lane.
- When steering input is released, the car smoothly settles into the nearest lane center.
- Existing acceleration, opponent AI, collision separation, drift visuals, and edge slowdown remain unchanged.

## Implementation

Update `updateDrivePlayer` in `game.js`:

- Remove curvature-based mutation of `r.lane` for the player.
- When neither steering key is held, move `r.lane` toward `Math.round(r.lane)` at a controlled rate.
- Keep the existing curve value for visual drift and edge feedback.

No new runtime module or persistent state is required.

## Verification

Add legacy-race browser tests that verify:

1. Holding only the throttle through a generated curve keeps the player in the starting lane.
2. Releasing steering settles the player at the nearest lane center.
3. Existing launch and collision regression tests continue to pass.
