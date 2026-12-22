import { describe, it, expect, beforeEach } from 'vitest';
import {
  serializeCircuit,
  deserializeCircuit,
  CIRCUIT_FILE_VERSION,
} from '../src/models/circuitSerialization';
import { useEditorStore } from '../src/store/editorStore';
import { ComponentLibrary } from '../src/engine/library';
import { Circuit, ComponentDefinition } from '../src/models/circuit';

describe('circuitSerialization & store load/rename actions', () => {
  beforeEach(() => {
    useEditorStore.getState().clearAll();
  });

  it('round-trips a full Circuit including breadboard, analyses, and customModels/customComponents', () => {
    const customDef: ComponentDefinition = {
      type: 'custom_test_part',
      name: 'Custom Test Part',
      category: 'custom',
      pins: [
        { id: '1', label: 'in', offset: { x: -20, y: 0 } },
        { id: '2', label: 'out', offset: { x: 20, y: 0 } },
      ],
      defaultParams: { resistance: '470' },
      spice: { prefix: 'R', modelType: 'primitive' },
    };

    const circuit: Circuit = {
      id: 'circuit-rt-1',
      name: 'Test Round Trip',
      components: [
        {
          id: 'c1',
          type: 'resistor',
          refDes: 'R1',
          position: { x: 100, y: 200 },
          rotation: 90,
          mirrored: true,
          params: { resistance: '2.2k' },
        },
      ],
      wires: [
        {
          id: 'w1',
          color: '#e74c3c',
          points: [
            { x: 80, y: 200 },
            { x: 120, y: 200 },
          ],
        },
      ],
      analyses: [{ kind: 'tran', params: { step: '10u', stop: '2m' } }],
      customModels: '.model MYD D(IS=1e-14)',
      customComponents: { custom_test_part: customDef },
      breadboard: {
        layout: 'full',
        placements: [{ componentId: 'c1', legHoles: { '1': '1a', '2': '5a' } }],
        jumperWires: [
          {
            id: 'j1',
            startHole: '5b',
            endHole: 'pwr-left---0',
            color: '#3498db',
            points: [
              { x: 85, y: 85 },
              { x: 20, y: 25 },
            ],
          },
        ],
      },
    };

    const serialized = serializeCircuit(circuit);
    const parsedWrapper = JSON.parse(serialized);
    expect(parsedWrapper.format).toBe('myeelab-circuit');
    expect(parsedWrapper.version).toBe(CIRCUIT_FILE_VERSION);

    const restored = deserializeCircuit(serialized);
    expect(restored.id).toBe(circuit.id);
    expect(restored.name).toBe(circuit.name);
    expect(restored.components).toEqual(circuit.components);
    expect(restored.wires).toEqual(circuit.wires);
    expect(restored.analyses).toEqual(circuit.analyses);
    expect(restored.customModels).toBe(circuit.customModels);
    expect(restored.customComponents).toEqual(circuit.customComponents);
    expect(restored.breadboard).toEqual(circuit.breadboard);
  });

  it('rejects malformed JSON and invalid circuit schemas with descriptive errors', () => {
    expect(() => deserializeCircuit('{not json')).toThrow(/Invalid JSON/i);
    expect(() => deserializeCircuit('[]')).toThrow(/object/i);
    expect(() => deserializeCircuit(JSON.stringify({ format: 'myeelab-circuit', version: 99, circuit: {} }))).toThrow(
      /Unsupported circuit file version/i
    );
    expect(() => deserializeCircuit(JSON.stringify({ wires: [] }))).toThrow(/components/i);
    expect(() =>
      deserializeCircuit(
        JSON.stringify({
          components: [{ id: 'c1', type: 'resistor', position: { x: 'bad', y: 0 } }],
          wires: [],
        })
      )
    ).toThrow(/position/i);
    expect(() =>
      deserializeCircuit(
        JSON.stringify({
          components: [],
          wires: [{ id: 'w1', points: [{ x: 0 }] }],
        })
      )
    ).toThrow(/points/i);
  });

  it('loadCircuit hydrates customComponents, assigns refDes, clears selection/probes, and resets undo history', () => {
    const store = useEditorStore.getState();
    store.addComponent('resistor', { x: 40, y: 40 });
    store.toggleProbe('n1', 40, 40);
    expect(useEditorStore.getState().selectedIds.length).toBe(1);
    expect(useEditorStore.getState().probes.length).toBe(1);
    expect(useEditorStore.temporal.getState().pastStates.length).toBeGreaterThan(0);

    const customDef: ComponentDefinition = {
      type: 'custom_loaded_ic',
      name: 'Loaded IC',
      category: 'custom',
      pins: [
        { id: '1', label: 'in', offset: { x: -20, y: 0 } },
        { id: '2', label: 'out', offset: { x: 20, y: 0 } },
      ],
      spice: { prefix: 'X', modelType: 'subcircuit', subcircuitName: 'LOADED_IC' },
    };

    const incoming: Circuit = {
      id: 'loaded-1',
      name: 'Loaded Project',
      components: [
        {
          id: 'comp-a',
          type: 'resistor',
          position: { x: 100, y: 100 },
          rotation: 0,
          mirrored: false,
          params: { resistance: '10k' },
        },
      ],
      wires: [],
      analyses: [{ kind: 'op', params: {} }],
      customComponents: { custom_loaded_ic: customDef },
    };

    useEditorStore.getState().loadCircuit(incoming, { activeAnalysis: 'op' });

    const next = useEditorStore.getState();
    expect(next.circuit.id).toBe('loaded-1');
    expect(next.circuit.name).toBe('Loaded Project');
    expect(next.circuit.components[0].refDes).toBe('R1');
    expect(next.selectedIds).toEqual([]);
    expect(next.probes).toEqual([]);
    expect(next.activeAnalysis).toBe('op');
    expect(ComponentLibrary['custom_loaded_ic']).toEqual(customDef);
    expect(useEditorStore.temporal.getState().pastStates.length).toBe(0);

    delete ComponentLibrary['custom_loaded_ic'];
  });

  it('setCircuitName updates circuit.name', () => {
    useEditorStore.getState().setCircuitName('Audio Preamp');
    expect(useEditorStore.getState().circuit.name).toBe('Audio Preamp');
  });
});
