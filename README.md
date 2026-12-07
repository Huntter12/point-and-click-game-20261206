# point-and-click-game-20261206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Huntter12/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Huntter12/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Light of Gull Rock — a point-and-click adventure. You are Wren, a young lighthouse keeper's apprentice on Gull Rock island. A storm is rolling in at dusk, the great lamp is dark, and the supply ship Meridian is out in the storm. Relight the lamp before the ship reaches the rocks.

## Run it

```sh
node serve.ts
# open http://localhost:8080/
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=x7p1pery&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## How to play

- **Explore the lamp room** — click hotspots to examine them. Every usable
  thing pulses gold; hovering one shows its name near the cursor. Wren
  walks to whatever you click.
- **Use the inventory** — click an item in your pockets to select it, then
  click a hotspot to use it there. `Esc` deselects.
- **Talk to Old Maren** — the retired keeper remembers what you have done,
  and she will not give you the wick-drying clue until you have read the
  keeper's logbook.
- **The puzzle chain** — unlock the sea-chest with the brass key, take the
  oil can, fill the lamp with oil — then the wet wick hisses and dies. Read
  the logbook, dry the wick by the iron stove, strike a match to light the
  lamp, climb to the lamp gallery and pull the canvas cover off the great
  lens.
- **The prisms** — the storm tore three shards from the lens and threw them
  down the cliff path. Bring them back, polish the lens with the oiled rag,
  set the shards in, and turn each prism till its colour finds its mark:
  red for the wreck, green for the gulls, gold for home.
- **The tide-bell** — once the beam is focused, Maren hums the bell-song:
  low, high, mid, high. Ring it true on the tide-bell's chime bars and the
  iron door at the spiral stair-top swings open. A wrong note wakes a surge.
- **Elias** — once the lamp burns, a voice calls from the wreck on the cliff.
  Haul Elias up before the countdown runs out — but not while the waves are
  at their highest. If the sea takes him, it gives him back once, when the
  storm drops.
- **The lamp room** — climb the spiral stair and turn the brass igniter wheel:
  the great lens catches and the beam is yours to aim. The Meridian, the
  village — or, if Elias was saved, the wreck: the reunion.
- **Win** — when the lens burns and the beam falls where you choose, the
  story ends in light.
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
the same click handlers a player triggers (`?shot=cover|bell|rescue|maren`):
the lamp room with the great lens igniting and the beam cutting the storm to
the Meridian below, the tide-bell puzzle mid-sequence, Elias's rescue on the
cliff in lightning with the countdown running, and Maren's reunion with
Wren's journal open on the Elias note.
