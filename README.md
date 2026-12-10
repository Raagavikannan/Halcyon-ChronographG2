<<<<<<< HEAD
# G0785 — HALCYON CHRONOGRAPH

A polished, browser-based 2D simulation puzzle set in a sheltered cove. Operate two independent tidepool chronographs, split their lap-hands, and synchronize staggered relays to the central master beat.

## Objective

Synchronize every relay before the simulation ends. Each relay belongs to Node A or Node B and has its own target phase. Select the correct node, tune its lap-hand, and activate its relay during the master beat window.

## Features

- Canvas-rendered cove with animated water lines, tidepool rings, chronograph hands and glow effects.
- Two independently moving chronograph nodes with separate phase controls.
- Split-hand / linked-control mode.
- High-friction and zero-friction room states with different tuning increments and visual treatments.
- Central pulsing master beat and relay timing windows.
- Level 2 moving moon-tide eddies that dynamically block relay paths.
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
- Click a relay marker on the connecting path to attempt synchronization.
- Use the friction and split controls in the lower control dock.
- Use menu, pause, restart and level buttons to navigate.

## Room states

- **HIGH-FRICTION:** Slower hand movement and finer, more stable tuning.
- **ZERO-FRICTION:** Faster hand movement and larger tuning increments. Use it when a larger phase correction is needed.

## Levels

### Level 1 — The Quiet Cove
Four staggered relays, no moving eddies and no countdown. Learn to select each node, tune its phase and catch the master beat.

### Level 2 — Moon-Tide Finale
Six relays, a 90-second countdown and three moving receding moon-tide eddies. Eddies move across the cove and temporarily block relay routes. Wait for a clear route before attempting a relay.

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

A relay succeeds only when its assigned node's lap-hand is close to that relay's target phase **and** the master beat indicator is inside its highlighted timing window. A blocked relay cannot be activated. A successful relay awards score; a mistimed attempt incurs a small score penalty.

The simulation is intentionally deterministic in its core timing rules, while water animation and eddy movement provide a changing visual environment.
=======
# Halcyon-ChronographG2
>>>>>>> f29c2c55c1bb618b3350d281c8e8143ab52da9eb
