import { Circuit, Probe } from '../models/circuit';
import { NodeResolver } from '../engine/nodeResolver';

export interface ExampleCircuit {
  id: string;
  name: string;
  category: 'Starter' | 'Analog' | 'Filters' | 'Transistors';
  description: string;
  recommendedAnalysis: 'interactive' | 'op' | 'tran' | 'ac';
  recommendedView: 'schematic' | 'breadboard';
  probeComponent?: { componentId: string; pinId: string; color: string; x: number; y: number };
  circuit: Circuit;
}

/**
 * Resolves the current nodeId for an example's default probe from its circuit geometry.
 */
export function resolveExampleProbes(example: ExampleCircuit): Probe[] {
  if (!example.probeComponent) return [];
  const resolver = new NodeResolver();
  const { components } = resolver.resolve(example.circuit);
  const pinMap = components.get(example.probeComponent.componentId);
  const nodeId = pinMap?.get(example.probeComponent.pinId);
  if (!nodeId || nodeId === '0') return [];
  return [
    {
      nodeId,
      color: example.probeComponent.color,
      x: example.probeComponent.x,
      y: example.probeComponent.y,
    },
  ];
}

export const EXAMPLE_CIRCUITS: ExampleCircuit[] = [
  {
    id: 'led-breadboard',
    name: 'LED + Resistor (Starter)',
    category: 'Starter',
    description: 'Simple 5V DC source driving a red LED through a 220Ω current-limiting resistor. Try switching between Schematic and Breadboard views.',
    recommendedAnalysis: 'interactive',
    recommendedView: 'schematic',
    probeComponent: { componentId: 'ex-led-d1', pinId: '1', color: '#e74c3c', x: 400, y: 200 },
    circuit: {
      id: 'example-led-breadboard',
      name: 'LED + Resistor (Starter)',
      components: [
        {
          id: 'ex-led-v1',
          type: 'vsource',
          refDes: 'V1',
          position: { x: 200, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { dc: '5', type: 'dc' },
        },
        {
          id: 'ex-led-r1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 300, y: 160 },
          rotation: 270,
          mirrored: false,
          params: { resistance: '220' },
        },
        {
          id: 'ex-led-d1',
          type: 'led',
          refDes: 'D1',
          position: { x: 400, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { model: 'LED_RED', color: '#ff0000' },
        },
        {
          id: 'ex-led-gnd',
          type: 'ground',
          position: { x: 300, y: 340 },
          rotation: 0,
          mirrored: false,
          params: {},
        },
      ],
      wires: [
        {
          id: 'ex-led-w1',
          points: [
            { x: 200, y: 220 },
            { x: 200, y: 160 },
            { x: 280, y: 160 },
          ],
        },
        {
          id: 'ex-led-w2',
          points: [
            { x: 320, y: 160 },
            { x: 400, y: 160 },
            { x: 400, y: 220 },
          ],
        },
        {
          id: 'ex-led-w3',
          points: [
            { x: 200, y: 260 },
            { x: 200, y: 320 },
            { x: 300, y: 320 },
          ],
        },
        {
          id: 'ex-led-w4',
          points: [
            { x: 400, y: 260 },
            { x: 400, y: 320 },
            { x: 300, y: 320 },
          ],
        },
      ],
      analyses: [
        { kind: 'tran', params: { step: '100u', stop: '10m' } },
        { kind: 'ac', params: { variation: 'dec', points: '10', fstart: '1', fstop: '1Meg' } },
        { kind: 'op', params: {} },
      ],
      breadboard: {
        layout: 'half',
        placements: [
          { componentId: 'ex-led-v1', legHoles: { '1': '5a', '2': '15a' } },
          { componentId: 'ex-led-r1', legHoles: { '1': '5c', '2': '10c' } },
          { componentId: 'ex-led-d1', legHoles: { '1': '10e', '2': '15e' } },
          { componentId: 'ex-led-gnd', legHoles: { '1': '15b' } },
        ],
        jumperWires: [],
      },
    },
  },
  {
    id: 'voltage-divider',
    name: 'DC Voltage Divider',
    category: 'Starter',
    description: '10V DC supply split equally across two 1kΩ resistors to produce a 5.0V midpoint.',
    recommendedAnalysis: 'op',
    recommendedView: 'schematic',
    probeComponent: { componentId: 'ex-vd-r2', pinId: '1', color: '#3498db', x: 340, y: 240 },
    circuit: {
      id: 'example-voltage-divider',
      name: 'DC Voltage Divider',
      components: [
        {
          id: 'ex-vd-v1',
          type: 'vsource',
          refDes: 'V1',
          position: { x: 200, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { dc: '10', type: 'dc' },
        },
        {
          id: 'ex-vd-r1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 340, y: 200 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '1k' },
        },
        {
          id: 'ex-vd-r2',
          type: 'resistor',
          refDes: 'R2',
          position: { x: 340, y: 280 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '1k' },
        },
        {
          id: 'ex-vd-gnd',
          type: 'ground',
          position: { x: 200, y: 340 },
          rotation: 0,
          mirrored: false,
          params: {},
        },
      ],
      wires: [
        {
          id: 'ex-vd-w1',
          points: [
            { x: 200, y: 220 },
            { x: 200, y: 180 },
            { x: 340, y: 180 },
          ],
        },
        {
          id: 'ex-vd-w2',
          points: [
            { x: 340, y: 220 },
            { x: 340, y: 260 },
          ],
        },
        {
          id: 'ex-vd-w3',
          points: [
            { x: 200, y: 260 },
            { x: 200, y: 320 },
          ],
        },
        {
          id: 'ex-vd-w4',
          points: [
            { x: 340, y: 300 },
            { x: 340, y: 320 },
            { x: 200, y: 320 },
          ],
        },
      ],
      analyses: [
        { kind: 'op', params: {} },
        { kind: 'tran', params: { step: '100u', stop: '10m' } },
        { kind: 'ac', params: { variation: 'dec', points: '10', fstart: '1', fstop: '1Meg' } },
      ],
      breadboard: { layout: 'half', placements: [], jumperWires: [] },
    },
  },
  {
    id: 'rc-lowpass',
    name: 'RC Low-Pass Filter',
    category: 'Filters',
    description: 'First-order RC filter (1kΩ + 100nF, fc ≈ 1.59 kHz). Inspect both Transient waveform and AC Bode plot.',
    recommendedAnalysis: 'ac',
    recommendedView: 'schematic',
    probeComponent: { componentId: 'ex-rc-c1', pinId: '1', color: '#2ecc71', x: 400, y: 190 },
    circuit: {
      id: 'example-rc-lowpass',
      name: 'RC Low-Pass Filter',
      components: [
        {
          id: 'ex-rc-v1',
          type: 'function_generator',
          refDes: 'V1',
          position: { x: 200, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { type: 'sin', offset: '0', amplitude: '5', frequency: '1k' },
        },
        {
          id: 'ex-rc-r1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 300, y: 160 },
          rotation: 270,
          mirrored: false,
          params: { resistance: '1k' },
        },
        {
          id: 'ex-rc-c1',
          type: 'capacitor',
          refDes: 'C1',
          position: { x: 400, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { capacitance: '100n' },
        },
        {
          id: 'ex-rc-gnd',
          type: 'ground',
          position: { x: 300, y: 340 },
          rotation: 0,
          mirrored: false,
          params: {},
        },
      ],
      wires: [
        {
          id: 'ex-rc-w1',
          points: [
            { x: 200, y: 220 },
            { x: 200, y: 160 },
            { x: 280, y: 160 },
          ],
        },
        {
          id: 'ex-rc-w2',
          points: [
            { x: 320, y: 160 },
            { x: 400, y: 160 },
            { x: 400, y: 220 },
          ],
        },
        {
          id: 'ex-rc-w3',
          points: [
            { x: 200, y: 260 },
            { x: 200, y: 320 },
            { x: 300, y: 320 },
          ],
        },
        {
          id: 'ex-rc-w4',
          points: [
            { x: 400, y: 260 },
            { x: 400, y: 320 },
            { x: 300, y: 320 },
          ],
        },
      ],
      analyses: [
        { kind: 'tran', params: { step: '20u', stop: '5m' } },
        { kind: 'ac', params: { variation: 'dec', points: '20', fstart: '10', fstop: '100k' } },
        { kind: 'op', params: {} },
      ],
      breadboard: { layout: 'half', placements: [], jumperWires: [] },
    },
  },
  {
    id: 'bjt-amp',
    name: 'NPN Common-Emitter Amplifier',
    category: 'Transistors',
    description: '2N3904 voltage-divider biased common-emitter amplifier amplifying a 200mV 1kHz sine input.',
    recommendedAnalysis: 'tran',
    recommendedView: 'schematic',
    probeComponent: { componentId: 'ex-bjt-r5', pinId: '1', color: '#9b59b6', x: 560, y: 240 },
    circuit: {
      id: 'example-bjt-amp',
      name: 'NPN Common-Emitter Amplifier',
      components: [
        {
          id: 'ex-bjt-v1',
          type: 'vsource',
          refDes: 'V1',
          position: { x: 120, y: 260 },
          rotation: 0,
          mirrored: false,
          params: { dc: '12', type: 'dc' },
        },
        {
          id: 'ex-bjt-v2',
          type: 'function_generator',
          refDes: 'V2',
          position: { x: 160, y: 360 },
          rotation: 0,
          mirrored: false,
          params: { type: 'sin', offset: '0', amplitude: '0.2', frequency: '1k' },
        },
        {
          id: 'ex-bjt-c1',
          type: 'capacitor',
          refDes: 'C1',
          position: { x: 220, y: 260 },
          rotation: 270,
          mirrored: false,
          params: { capacitance: '10u' },
        },
        {
          id: 'ex-bjt-r1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 280, y: 180 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '47k' },
        },
        {
          id: 'ex-bjt-r2',
          type: 'resistor',
          refDes: 'R2',
          position: { x: 280, y: 320 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '10k' },
        },
        {
          id: 'ex-bjt-q1',
          type: 'npn',
          refDes: 'Q1',
          position: { x: 380, y: 260 },
          rotation: 0,
          mirrored: false,
          params: { model: '2N3904' },
        },
        {
          id: 'ex-bjt-r3',
          type: 'resistor',
          refDes: 'R3',
          position: { x: 400, y: 180 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '2.2k' },
        },
        {
          id: 'ex-bjt-r4',
          type: 'resistor',
          refDes: 'R4',
          position: { x: 400, y: 340 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '470' },
        },
        {
          id: 'ex-bjt-c2',
          type: 'capacitor',
          refDes: 'C2',
          position: { x: 480, y: 220 },
          rotation: 270,
          mirrored: false,
          params: { capacitance: '10u' },
        },
        {
          id: 'ex-bjt-r5',
          type: 'resistor',
          refDes: 'R5',
          position: { x: 560, y: 300 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '10k' },
        },
        {
          id: 'ex-bjt-gnd',
          type: 'ground',
          position: { x: 360, y: 440 },
          rotation: 0,
          mirrored: false,
          params: {},
        },
      ],
      wires: [
        { id: 'ex-bjt-w1', points: [{ x: 120, y: 240 }, { x: 120, y: 120 }, { x: 280, y: 120 }, { x: 400, y: 120 }] },
        { id: 'ex-bjt-w2', points: [{ x: 280, y: 120 }, { x: 280, y: 160 }] },
        { id: 'ex-bjt-w3', points: [{ x: 400, y: 120 }, { x: 400, y: 160 }] },
        { id: 'ex-bjt-w4', points: [{ x: 160, y: 340 }, { x: 160, y: 260 }, { x: 200, y: 260 }] },
        { id: 'ex-bjt-w5', points: [{ x: 240, y: 260 }, { x: 280, y: 260 }, { x: 360, y: 260 }] },
        { id: 'ex-bjt-w6', points: [{ x: 280, y: 200 }, { x: 280, y: 260 }] },
        { id: 'ex-bjt-w7', points: [{ x: 280, y: 260 }, { x: 280, y: 300 }] },
        { id: 'ex-bjt-w8', points: [{ x: 400, y: 200 }, { x: 400, y: 220 }, { x: 400, y: 240 }] },
        { id: 'ex-bjt-w9', points: [{ x: 400, y: 220 }, { x: 460, y: 220 }] },
        { id: 'ex-bjt-w10', points: [{ x: 400, y: 280 }, { x: 400, y: 320 }] },
        { id: 'ex-bjt-w11', points: [{ x: 500, y: 220 }, { x: 560, y: 220 }, { x: 560, y: 280 }] },
        { id: 'ex-bjt-w12', points: [{ x: 120, y: 280 }, { x: 120, y: 420 }, { x: 280, y: 420 }] },
        { id: 'ex-bjt-w13', points: [{ x: 160, y: 380 }, { x: 160, y: 420 }] },
        { id: 'ex-bjt-w14', points: [{ x: 280, y: 340 }, { x: 280, y: 420 }, { x: 360, y: 420 }] },
        { id: 'ex-bjt-w15', points: [{ x: 400, y: 360 }, { x: 400, y: 420 }, { x: 360, y: 420 }] },
        { id: 'ex-bjt-w16', points: [{ x: 560, y: 320 }, { x: 560, y: 420 }, { x: 400, y: 420 }] },
      ],
      analyses: [
        { kind: 'tran', params: { step: '20u', stop: '5m' } },
        { kind: 'ac', params: { variation: 'dec', points: '20', fstart: '10', fstop: '1Meg' } },
        { kind: 'op', params: {} },
      ],
      breadboard: { layout: 'half', placements: [], jumperWires: [] },
    },
  },
  {
    id: 'opamp-sallen-key',
    name: 'Op-Amp Sallen-Key Low-Pass Filter',
    category: 'Analog',
    description: '2nd-order active Butterworth low-pass filter (fc ≈ 1.5 kHz, -40 dB/dec roll-off) using LM358.',
    recommendedAnalysis: 'ac',
    recommendedView: 'schematic',
    probeComponent: { componentId: 'ex-sk-u1', pinId: '5', color: '#e67e22', x: 500, y: 190 },
    circuit: {
      id: 'example-opamp-sallen-key',
      name: 'Op-Amp Sallen-Key Low-Pass Filter',
      components: [
        {
          id: 'ex-sk-v1',
          type: 'function_generator',
          refDes: 'V1',
          position: { x: 140, y: 240 },
          rotation: 0,
          mirrored: false,
          params: { type: 'sin', offset: '0', amplitude: '1', frequency: '1k' },
        },
        {
          id: 'ex-sk-r1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 220, y: 180 },
          rotation: 270,
          mirrored: false,
          params: { resistance: '1k' },
        },
        {
          id: 'ex-sk-r2',
          type: 'resistor',
          refDes: 'R2',
          position: { x: 320, y: 180 },
          rotation: 270,
          mirrored: false,
          params: { resistance: '1k' },
        },
        {
          id: 'ex-sk-c1',
          type: 'capacitor',
          refDes: 'C1',
          position: { x: 280, y: 100 },
          rotation: 270,
          mirrored: false,
          params: { capacitance: '150n' },
        },
        {
          id: 'ex-sk-c2',
          type: 'capacitor',
          refDes: 'C2',
          position: { x: 380, y: 260 },
          rotation: 0,
          mirrored: false,
          params: { capacitance: '75n' },
        },
        {
          id: 'ex-sk-u1',
          type: 'opamp',
          refDes: 'U1',
          position: { x: 460, y: 190 },
          rotation: 0,
          mirrored: false,
          params: { model: 'LM358' },
        },
        {
          id: 'ex-sk-vsup',
          type: 'vsource',
          refDes: 'V2',
          position: { x: 560, y: 120 },
          rotation: 0,
          mirrored: false,
          params: { dc: '12', type: 'dc' },
        },
        {
          id: 'ex-sk-gnd',
          type: 'ground',
          position: { x: 380, y: 340 },
          rotation: 0,
          mirrored: false,
          params: {},
        },
      ],
      wires: [
        { id: 'ex-sk-w1', points: [{ x: 140, y: 220 }, { x: 140, y: 180 }, { x: 200, y: 180 }] },
        { id: 'ex-sk-w2', points: [{ x: 240, y: 180 }, { x: 260, y: 180 }, { x: 300, y: 180 }] },
        { id: 'ex-sk-w3', points: [{ x: 260, y: 180 }, { x: 260, y: 100 }] },
        { id: 'ex-sk-w4', points: [{ x: 300, y: 100 }, { x: 500, y: 100 }, { x: 500, y: 190 }, { x: 480, y: 190 }] },
        { id: 'ex-sk-w5', points: [{ x: 340, y: 180 }, { x: 380, y: 180 }, { x: 440, y: 180 }] },
        { id: 'ex-sk-w6', points: [{ x: 380, y: 240 }, { x: 380, y: 180 }] },
        { id: 'ex-sk-w7', points: [{ x: 440, y: 200 }, { x: 440, y: 240 }, { x: 500, y: 240 }, { x: 500, y: 190 }] },
        { id: 'ex-sk-w8', points: [{ x: 560, y: 100 }, { x: 560, y: 60 }, { x: 460, y: 60 }, { x: 460, y: 170 }] },
        { id: 'ex-sk-w9', points: [{ x: 460, y: 210 }, { x: 460, y: 320 }, { x: 380, y: 320 }] },
        { id: 'ex-sk-w10', points: [{ x: 560, y: 140 }, { x: 560, y: 320 }, { x: 460, y: 320 }] },
        { id: 'ex-sk-w11', points: [{ x: 140, y: 260 }, { x: 140, y: 320 }, { x: 380, y: 320 }] },
        { id: 'ex-sk-w12', points: [{ x: 380, y: 280 }, { x: 380, y: 320 }] },
      ],
      analyses: [
        { kind: 'ac', params: { variation: 'dec', points: '20', fstart: '10', fstop: '100k' } },
        { kind: 'tran', params: { step: '20u', stop: '5m' } },
        { kind: 'op', params: {} },
      ],
      breadboard: { layout: 'half', placements: [], jumperWires: [] },
    },
  },
];

export function getExampleById(id: string): ExampleCircuit | undefined {
  return EXAMPLE_CIRCUITS.find((e) => e.id === id);
}
