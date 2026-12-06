# The Last Light of Gull Rock

A point-and-click adventure. You are Wren, a young lighthouse keeper's
apprentice on Gull Rock island. A storm is rolling in at dusk, the great lamp
is dark, and the supply ship Meridian is out in the storm. Relight the lamp
before the ship reaches the rocks.

## How to play

- **Explore the lamp room** — click hotspots to examine them. Hovering a
  hotspot shows its name and a glowing outline.
- **Use the inventory** — click an item in your pockets to select it, then
  click a hotspot to use it there. `Esc` deselects.
- **The puzzle chain** — unlock the sea-chest with the brass key, take the
  oil can, fill the lamp with oil, then strike a match to light it.
- **Win** — when the lamp burns, the beam sweeps the storm sea and the
  Meridian sees her way home.
- `M` mutes the synthesized sounds, `R` restarts after winning.

## How to run

Any static server works — the game is plain files under `game/` with no
build step:

```sh
node serve.ts
# open http://localhost:8080/
```

## Screenshots

`screenshots/` holds four real renders of the game's own code, staged through
the same click handlers a player triggers (`?shot=start|play|puzzle|end`):
the intro scene, the chest opened and the oil can collected, the lamp filled,
and the lamp lit with the win panel.
