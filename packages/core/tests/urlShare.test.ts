import { describe, it, expect } from 'vitest';
import {
  encodeCircuitToHash,
  decodeCircuitFromHash,
  SHARE_HASH_PREFIX,
} from '../src/models/urlShare';
import { getExampleById } from '../src/examples';

describe('urlShare (zero-backend URL-hash circuit sharing)', () => {
  it('round-trips led-breadboard with metadata', async () => {
    const circuit = getExampleById('led-breadboard')!.circuit;
    const hash = await encodeCircuitToHash(circuit, {
      activeAnalysis: 'interactive',
      activeView: 'breadboard',
    });

    expect(hash.startsWith(SHARE_HASH_PREFIX)).toBe(true);

    const decoded = await decodeCircuitFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded!.activeAnalysis).toBe('interactive');
    expect(decoded!.activeView).toBe('breadboard');
    expect(decoded!.circuit.id).toBe(circuit.id);
    expect(decoded!.circuit.name).toBe(circuit.name);
    expect(decoded!.circuit.components).toEqual(circuit.components);
    expect(decoded!.circuit.wires).toEqual(circuit.wires);
    expect(decoded!.circuit.breadboard).toEqual(circuit.breadboard);
  });

  it('round-trips bjt-amp and compresses payload smaller than raw JSON when z1. is used', async () => {
    const circuit = getExampleById('bjt-amp')!.circuit;
    const rawJson = JSON.stringify({ v: 1, c: circuit, a: 'tran', vw: 'schematic' });
    const hash = await encodeCircuitToHash(circuit, {
      activeAnalysis: 'tran',
      activeView: 'schematic',
    });

    expect(hash.startsWith(`${SHARE_HASH_PREFIX}z1.`)).toBe(true);
    expect(hash.length).toBeLessThan(rawJson.length);

    const decoded = await decodeCircuitFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded!.activeAnalysis).toBe('tran');
    expect(decoded!.activeView).toBe('schematic');
    expect(decoded!.circuit.components.length).toBe(circuit.components.length);
    expect(decoded!.circuit.wires.length).toBe(circuit.wires.length);
  });

  it('decodes uncompressed j1. fallback hashes', async () => {
    const circuit = getExampleById('voltage-divider')!.circuit;
    const payload = JSON.stringify({ v: 1, c: circuit, a: 'op', vw: 'schematic' });
    const b64url = btoa(payload).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const hash = `${SHARE_HASH_PREFIX}j1.${b64url}`;

    const decoded = await decodeCircuitFromHash(hash);
    expect(decoded).not.toBeNull();
    expect(decoded!.activeAnalysis).toBe('op');
    expect(decoded!.activeView).toBe('schematic');
    expect(decoded!.circuit.name).toBe(circuit.name);
  });

  it('returns null for empty or unrelated hashes', async () => {
    expect(await decodeCircuitFromHash('')).toBeNull();
    expect(await decodeCircuitFromHash('#other')).toBeNull();
    expect(await decodeCircuitFromHash('#section=foo')).toBeNull();
  });

  it('throws descriptive errors for malformed or corrupted share hashes', async () => {
    await expect(decodeCircuitFromHash('#c=no-dot-here')).rejects.toThrow(/prefix/i);
    await expect(decodeCircuitFromHash('#c=z1.')).rejects.toThrow(/empty/i);
    await expect(decodeCircuitFromHash('#c=z1.notvalid')).rejects.toThrow(/decompress|base64/i);
    await expect(decodeCircuitFromHash('#c=xx.AAAA')).rejects.toThrow(/unsupported/i);
  });
});
