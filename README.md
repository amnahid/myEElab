# myEElab

**[Try the live simulator →](https://amnahid.github.io/myEElab/)**

A browser-based, SPICE-accurate circuit simulator powered by **ngspice (WebAssembly)** running entirely client-side inside a Web Worker, featuring two linked views of the same circuit: **Schematic** and **Breadboard**.

![myEElab Simulator](docs/screenshot.png)

## Key Features

- **Live ngspice WASM Simulation**: Client-side SPICE solving inside a Web Worker with zero backend calls — your circuits never leave your machine.
- **Multiple Analysis Modes**: Interactive live workbench, DC Operating Point (`.op`), Transient time-domain (`.tran`), and AC Sweep / Bode plot (`.ac`).
- **Linked Schematic & Breadboard Views**: Switch between standard schematic symbols and realistic physical parts using the same underlying circuit graph.
- **Virtual Instruments**: Draggable virtual multimeter (voltage, current, resistance, AC/RMS), oscilloscope window, current probes, and interactive waveform plotter.
- **Component Library & Custom Models**: Passives, sources, diodes/LEDs/Zeners, BJTs, MOSFETs, op-amps, timers, digital logic ICs, and custom `.model` / `.subckt` / EasyEDA part import.
- **Local Save, Share, Export & Import**: One-click client-side **Share Link** (compressed `#c=...` URL hash, zero backend), save/load `.myeelab.json` circuit files, export SPICE `.cir` netlists, load built-in verified examples, and import Proteus `.net` / `.cir` (and experimental `.pdsprj`) files.

## Getting Started

```bash
npm install
npm run dev
```

### Scripts

- `npm run dev` — Start the Vite development server for `@livespice/core`
- `npm test` — Run the Vitest test suite (including ngspice WASM simulation tests)
- `npm run build` — Typecheck and build the production bundle

## Repository Structure & Open-Core Architecture

```text
packages/
  core/     Open-source simulator core (Apache-2.0) — editor, netlist generator,
            ngspice WASM worker, waveform viewer. Zero network calls.
  cloud/    Proprietary cloud layer (accounts, sync, embeds, AI verification).
  web/      Application shell composing core (+ optional cloud).
apps/
  simulator/
  docs/
```

See [ROADMAP.md](./ROADMAP.md) for the full architecture and phased roadmap, [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines, and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) for community standards.
