# G0785 — HALCYON CHRONOGRAPH

Repository: `Halcyon-ChronographG2`

A browser-based 2D timing puzzle set in a sheltered cove. Operate two tidepool chronographs and synchronize their relays with the central master beat. The game includes a visual, guided trial before the main levels.

## Objective

Synchronize every relay. Select Node A or B, tune its lap-hand toward the relay target, then activate the relay when the master beat is aligned. The guided Trial Run uses arrows and highlighted controls to lead you through the actions.

## Features

- Canvas-rendered cove with animated water lines, tidepool rings, chronograph hands and glow effects.
- Two independently moving chronograph nodes with separate phase controls.
- Split-hand / linked-control mode.
- High-friction and zero-friction room states with different tuning increments and visual treatments.
- Central pulsing master beat and relay timing windows.
- Guided Trial Run with in-game visual prompts.
- On-screen tuning and relay activation buttons for mouse and touch play.
- Gentle moving moon-tide eddy in Level 2.
- Countdown, score, progress HUD, pause, restart, win and lose states.
- Responsive layout for desktop, laptop and mobile browser sizes.
- Optional synthesized sound cues; no external audio assets required.

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas API
- Web Audio API (optional sound cues)

## Controls

### Keyboard
| Key | Action |
|---|---|
| `ENTER` | Activate the next available relay |
| `A` | Select Node A |
| `D` | Select Node B |
| `SPACE` | Toggle split / linked control mode |
| `←` / `→` | Tune the selected lap-hand |
| `F` | Toggle High-Friction / Zero-Friction |
| `ESC` | Pause / resume |
| `R` | Instantly restart the current level |

### Mouse
- Click a node or its status card to select it.
- Click **TUNE LEFT** or **TUNE RIGHT** to adjust the selected lap-hand.
- Click **ACTIVATE RELAY** to attempt the next available relay. You can also click a relay marker in the playfield.
- Use the friction and split controls in the lower control dock.
- Use menu, pause, restart and level buttons to navigate.

The on-screen controls also work with touch input on mobile devices.

## Room states

- **HIGH-FRICTION:** Slower hand movement and finer, more stable tuning.
- **ZERO-FRICTION:** Faster hand movement and larger tuning increments. Use it when a larger phase correction is needed.

## Levels

### Trial Run — Guided practice
Two relays, no countdown and a six-step visual coach. Follow the dotted arrow and click the highlighted controls to practice selecting nodes, tuning hands, waiting for the beat and activating relays.

### Level 1 — The Quiet Cove
Three relays, no moving eddies and no countdown. Practice at a relaxed pace with a wide timing window.

### Level 2 — Moon-Tide Finale
Four relays, a 180-second countdown and one slow-moving eddy that can temporarily block a route. Wait for a clear route before attempting a blocked relay.

## Run locally

1. Download or clone this project.
2. Open the `Halcyon-Chronograph` folder in VS Code.
3. Open `index.html` directly in a modern browser, or use the VS Code **Live Server** extension.
4. No package installation or build step is required.

## Project structure

```text
Halcyon-Chronograph/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
```

`assets/` is reserved for optional future artwork and audio. The current game draws its environment and effects procedurally with Canvas, so it runs without external assets.

## Gameplay notes

A relay succeeds when its assigned node's lap-hand is near the target phase and the master beat is inside its timing window. A blocked relay cannot be activated. A successful relay awards score; a mistimed attempt incurs a small score penalty.

The simulation is intentionally deterministic in its core timing rules, while water animation and eddy movement provide a changing visual environment.
