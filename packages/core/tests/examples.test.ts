import { describe, it, expect } from 'vitest';
import { Simulation } from 'eecircuit-engine';
import { EXAMPLE_CIRCUITS, getExampleById, resolveExampleProbes } from '../src/examples';
import { NetlistGenerator } from '../src/engine/netlist';
import { NodeResolver } from '../src/engine/nodeResolver';

async function runNgspice(netlist: string) {
  const sim = new Simulation();
  await sim.start();
  sim.setNetList(netlist);
  return sim.runSim();
}

function getRealValues(results: any, name: string): number[] {
  const entry = results?.data?.find((d: any) => d.name.toLowerCase() === name.toLowerCase());
  if (!entry || !Array.isArray(entry.values)) return [];
  return entry.values.map((v: any) => (typeof v === 'object' && v !== null && 'real' in v ? Number(v.real) : Number(v)));
}

function getAcMagnitudesDb(results: any, name: string): { freq: number[]; db: number[] } {
  const freqEntry = results?.data?.find((d: any) => d.name === 'frequency');
  const sigEntry = results?.data?.find((d: any) => d.name.toLowerCase() === name.toLowerCase());
  if (!freqEntry || !sigEntry) return { freq: [], db: [] };
  const freq = freqEntry.values.map((v: any) => (typeof v === 'object' ? Number(v.real) : Number(v)));
  const db = sigEntry.values.map((v: any) =>
    20 * Math.log10(Math.max(1e-15, Math.hypot(Number(v.real ?? v), Number(v.img ?? 0))))
  );
  return { freq, db };
}

describe('Curated Example Circuits (ngspice verified)', () => {
  it('exposes 5 distinct examples with resolved probes', () => {
    expect(EXAMPLE_CIRCUITS.length).toBe(5);
    for (const ex of EXAMPLE_CIRCUITS) {
      expect(getExampleById(ex.id)).toBeDefined();
      const probes = resolveExampleProbes(ex);
      expect(probes.length).toBe(1);
    }
  });

  it('led-breadboard simulates with expected LED forward drop (~1.8-2.3V) and breadboard placements', async () => {
    const ex = getExampleById('led-breadboard')!;
    expect(ex.circuit.breadboard?.placements.length).toBe(4);

    const resolver = new NodeResolver();
    const { components } = resolver.resolve(ex.circuit);
    const anodeNode = components.get('ex-led-d1')?.get('1');
    const cathodeNode = components.get('ex-led-d1')?.get('2');
    expect(anodeNode).toBeDefined();
    expect(cathodeNode).toBe('0');

    const netlist = new NetlistGenerator().generate(ex.circuit, 'op');
    const results = await runNgspice(netlist);
    const vAnode = getRealValues(results, `v(${anodeNode})`)[0];
    expect(vAnode).toBeGreaterThan(1.6);
    expect(vAnode).toBeLessThan(2.5);
  });

  it('voltage-divider produces ~5.0V midpoint', async () => {
    const ex = getExampleById('voltage-divider')!;
    const probes = resolveExampleProbes(ex);
    const voutNode = probes[0].nodeId;

    const netlist = new NetlistGenerator().generate(ex.circuit, 'op');
    const results = await runNgspice(netlist);
    const vOut = getRealValues(results, `v(${voutNode})`)[0];
    expect(vOut).toBeCloseTo(5.0, 2);
  });

  it('rc-lowpass matches theoretical -3dB cutoff (~1.59 kHz) and transient response', async () => {
    const ex = getExampleById('rc-lowpass')!;
    const probes = resolveExampleProbes(ex);
    const voutNode = probes[0].nodeId;

    const acNetlist = new NetlistGenerator().generate(ex.circuit, 'ac');
    const acResults = await runNgspice(acNetlist);
    const { freq, db } = getAcMagnitudesDb(acResults, `v(${voutNode})`);
    expect(freq.length).toBeGreaterThan(20);

    // Low frequency (~10 Hz): ~0 dB
    expect(db[0]).toBeGreaterThan(-0.1);
    expect(db[0]).toBeLessThan(0.1);

    // Near fc = 1591.5 Hz: ~ -3 dB
    let idxFc = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < freq.length; i++) {
      const diff = Math.abs(freq[i] - 1591.5);
      if (diff < bestDiff) {
        bestDiff = diff;
        idxFc = i;
      }
    }
    expect(db[idxFc]).toBeGreaterThan(-4.0);
    expect(db[idxFc]).toBeLessThan(-2.0);

    // High frequency (~100 kHz): ~ -36 dB
    expect(db[db.length - 1]).toBeLessThan(-30);

    const tranNetlist = new NetlistGenerator().generate(ex.circuit, 'tran');
    const tranResults = await runNgspice(tranNetlist);
    const time = getRealValues(tranResults, 'time');
    const vOutTran = getRealValues(tranResults, `v(${voutNode})`);
    expect(time.length).toBeGreaterThan(20);
    const peakOut = Math.max(...vOutTran.map(Math.abs));
    expect(peakOut).toBeGreaterThan(2.5);
    expect(peakOut).toBeLessThan(5.0);
  });

  it('bjt-amp biases in active region and amplifies 200mV input signal', async () => {
    const ex = getExampleById('bjt-amp')!;
    const resolver = new NodeResolver();
    const { components } = resolver.resolve(ex.circuit);
    const collectorNode = components.get('ex-bjt-q1')?.get('c')!;
    const outNode = components.get('ex-bjt-r5')?.get('1')!;

    const opNetlist = new NetlistGenerator().generate(ex.circuit, 'op');
    const opResults = await runNgspice(opNetlist);
    const vCollectorDc = getRealValues(opResults, `v(${collectorNode})`)[0];
    // Active region quiescent collector voltage
    expect(vCollectorDc).toBeGreaterThan(3.0);
    expect(vCollectorDc).toBeLessThan(10.0);

    const tranNetlist = new NetlistGenerator().generate(ex.circuit, 'tran');
    const tranResults = await runNgspice(tranNetlist);
    const vOutTran = getRealValues(tranResults, `v(${outNode})`);
    // Skip initial transient settling (second half of window)
    const steadyHalf = vOutTran.slice(Math.floor(vOutTran.length / 2));
    const maxAbs = Math.max(...steadyHalf.map(Math.abs));
    // Input is 200mV peak with ~3.7x gain -> ~0.74V peak output
    expect(maxAbs).toBeGreaterThan(0.5);
    expect(maxAbs).toBeLessThan(1.5);
  });

  it('opamp-sallen-key exhibits flat passband and steep 2nd-order roll-off', async () => {
    const ex = getExampleById('opamp-sallen-key')!;
    const probes = resolveExampleProbes(ex);
    const outNode = probes[0].nodeId;

    const acNetlist = new NetlistGenerator().generate(ex.circuit, 'ac');
    const acResults = await runNgspice(acNetlist);
    const { freq, db } = getAcMagnitudesDb(acResults, `v(${outNode})`);
    expect(freq.length).toBeGreaterThan(20);

    // Passband (~10 Hz): ~0 dB
    expect(db[0]).toBeGreaterThan(-0.1);
    expect(db[0]).toBeLessThan(0.1);

    // Stopband (~100 kHz, > 60x fc): 2nd-order should attenuate > 60 dB
    expect(db[db.length - 1]).toBeLessThan(-60);
  });
});
