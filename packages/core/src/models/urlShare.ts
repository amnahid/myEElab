import { Circuit } from './circuit';
import { deserializeCircuit } from './circuitSerialization';

export const SHARE_HASH_PREFIX = '#c=';

export interface ShareMeta {
  activeAnalysis?: 'interactive' | 'op' | 'tran' | 'ac' | 'dc';
  activeView?: 'schematic' | 'breadboard';
}

interface SharePayload {
  v: 1;
  c: Circuit;
  a?: ShareMeta['activeAnalysis'];
  vw?: ShareMeta['activeView'];
}

const VALID_ANALYSES = new Set<NonNullable<ShareMeta['activeAnalysis']>>([
  'interactive',
  'op',
  'tran',
  'ac',
  'dc',
]);
const VALID_VIEWS = new Set<NonNullable<ShareMeta['activeView']>>([
  'schematic',
  'breadboard',
]);

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(b64url: string): Uint8Array {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function compressDeflateRaw(input: Uint8Array): Promise<Uint8Array> {
  const readable = new Blob([new Uint8Array(input)])
    .stream()
    .pipeThrough(new CompressionStream('deflate-raw'));
  const buf = await new Response(readable).arrayBuffer();
  return new Uint8Array(buf);
}

async function decompressDeflateRaw(input: Uint8Array): Promise<Uint8Array> {
  const readable = new Blob([new Uint8Array(input)])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'));
  const buf = await new Response(readable).arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Encodes a Circuit (and optional active analysis/view metadata) into a URL hash fragment (`#c=...`).
 * Uses native `CompressionStream('deflate-raw')` when available (`z1.`), falling back to raw UTF-8 (`j1.`).
 */
export async function encodeCircuitToHash(circuit: Circuit, meta?: ShareMeta): Promise<string> {
  const payload: SharePayload = {
    v: 1,
    c: circuit,
    ...(meta?.activeAnalysis ? { a: meta.activeAnalysis } : {}),
    ...(meta?.activeView ? { vw: meta.activeView } : {}),
  };

  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof CompressionStream === 'function') {
    const compressed = await compressDeflateRaw(jsonBytes);
    return `${SHARE_HASH_PREFIX}z1.${bytesToBase64Url(compressed)}`;
  }

  return `${SHARE_HASH_PREFIX}j1.${bytesToBase64Url(jsonBytes)}`;
}

/**
 * Decodes a shared circuit URL hash (`#c=...`). Returns `null` if the hash is empty or unrelated.
 * Throws a descriptive Error if the hash starts with `#c=` but is malformed or corrupted.
 */
export async function decodeCircuitFromHash(
  hash: string
): Promise<{ circuit: Circuit; activeAnalysis?: ShareMeta['activeAnalysis']; activeView?: ShareMeta['activeView'] } | null> {
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  if (!normalized.startsWith(SHARE_HASH_PREFIX)) {
    return null;
  }

  const token = normalized.slice(SHARE_HASH_PREFIX.length);
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) {
    throw new Error('Invalid share link: missing encoding prefix.');
  }

  const encoding = token.slice(0, dotIdx);
  const body = token.slice(dotIdx + 1);
  if (!body) {
    throw new Error('Invalid share link: empty payload.');
  }

  let rawBytes: Uint8Array;
  try {
    rawBytes = base64UrlToBytes(body);
  } catch {
    throw new Error('Invalid share link: corrupted base64 data.');
  }

  let jsonBytes: Uint8Array;
  if (encoding === 'z1') {
    if (typeof DecompressionStream !== 'function') {
      throw new Error('This browser does not support decompressing shared circuit links.');
    }
    try {
      jsonBytes = await decompressDeflateRaw(rawBytes);
    } catch {
      throw new Error('Invalid share link: failed to decompress circuit data.');
    }
  } else if (encoding === 'j1') {
    jsonBytes = rawBytes;
  } else {
    throw new Error(`Unsupported share link encoding "${encoding}".`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(jsonBytes));
  } catch {
    throw new Error('Invalid share link: payload is not valid JSON.');
  }

  if (typeof parsed !== 'object' || parsed === null || !('c' in parsed)) {
    throw new Error('Invalid share link: missing circuit payload.');
  }

  const payload = parsed as Partial<SharePayload>;
  const circuit = deserializeCircuit(JSON.stringify(payload.c));

  const activeAnalysis =
    payload.a && VALID_ANALYSES.has(payload.a) ? payload.a : undefined;
  const activeView =
    payload.vw && VALID_VIEWS.has(payload.vw) ? payload.vw : undefined;

  return { circuit, activeAnalysis, activeView };
}
