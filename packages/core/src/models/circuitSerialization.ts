import { AnalysisConfig, Breadboard, Circuit, ComponentInstance, Point, Wire } from '../models/circuit';
import { v4 as uuidv4 } from 'uuid';

export const CIRCUIT_FILE_VERSION = 1;

export interface SerializedCircuitFile {
  format: 'myeelab-circuit';
  version: number;
  exportedAt: string;
  circuit: Circuit;
}

const DEFAULT_ANALYSES: AnalysisConfig[] = [
  { kind: 'tran', params: { step: '100u', stop: '10m' } },
  { kind: 'ac', params: { variation: 'dec', points: '10', fstart: '1', fstop: '1Meg' } },
  { kind: 'op', params: {} },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidPoint(value: unknown): value is Point {
  return (
    isRecord(value) &&
    typeof value.x === 'number' &&
    Number.isFinite(value.x) &&
    typeof value.y === 'number' &&
    Number.isFinite(value.y)
  );
}

function normalizeRotation(rot: unknown): 0 | 90 | 180 | 270 {
  if (rot === 0 || rot === 90 || rot === 180 || rot === 270) {
    return rot;
  }
  return 0;
}

function validateComponents(rawComponents: unknown): ComponentInstance[] {
  if (!Array.isArray(rawComponents)) {
    throw new Error('Invalid circuit file: "components" must be an array.');
  }
  return rawComponents.map((item, idx) => {
    if (!isRecord(item)) {
      throw new Error(`Invalid component at index ${idx}: expected an object.`);
    }
    if (typeof item.id !== 'string' || item.id.trim().length === 0) {
      throw new Error(`Invalid component at index ${idx}: "id" must be a non-empty string.`);
    }
    if (typeof item.type !== 'string' || item.type.trim().length === 0) {
      throw new Error(`Invalid component "${item.id}": "type" must be a non-empty string.`);
    }
    if (!isValidPoint(item.position)) {
      throw new Error(`Invalid component "${item.id}": "position" must have finite numeric x and y.`);
    }
    if (item.params !== undefined && !isRecord(item.params)) {
      throw new Error(`Invalid component "${item.id}": "params" must be an object.`);
    }
    const params: Record<string, number | string> = {};
    if (isRecord(item.params)) {
      for (const [k, v] of Object.entries(item.params)) {
        if (typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v))) {
          params[k] = v;
        } else if (v !== undefined && v !== null) {
          params[k] = String(v);
        }
      }
    }

    const comp: ComponentInstance = {
      id: item.id,
      type: item.type,
      position: { x: item.position.x, y: item.position.y },
      rotation: normalizeRotation(item.rotation),
      mirrored: Boolean(item.mirrored),
      params,
    };

    if (typeof item.color === 'string') comp.color = item.color;
    if (typeof item.refDes === 'string') comp.refDes = item.refDes;
    if (isRecord(item.customDefinition)) {
      comp.customDefinition = item.customDefinition as unknown as ComponentInstance['customDefinition'];
    }
    return comp;
  });
}

function validateWires(rawWires: unknown): Wire[] {
  if (!Array.isArray(rawWires)) {
    throw new Error('Invalid circuit file: "wires" must be an array.');
  }
  return rawWires.map((item, idx) => {
    if (!isRecord(item)) {
      throw new Error(`Invalid wire at index ${idx}: expected an object.`);
    }
    if (typeof item.id !== 'string' || item.id.trim().length === 0) {
      throw new Error(`Invalid wire at index ${idx}: "id" must be a non-empty string.`);
    }
    if (!Array.isArray(item.points) || !item.points.every(isValidPoint)) {
      throw new Error(`Invalid wire "${item.id}": "points" must be an array of { x, y } coordinates.`);
    }
    const wire: Wire = {
      id: item.id,
      points: item.points.map((p) => ({ x: p.x, y: p.y })),
    };
    if (typeof item.color === 'string') wire.color = item.color;
    return wire;
  });
}

function normalizeAnalyses(rawAnalyses: unknown): AnalysisConfig[] {
  if (!Array.isArray(rawAnalyses) || rawAnalyses.length === 0) {
    return DEFAULT_ANALYSES.map((a) => ({ kind: a.kind, params: { ...a.params } }));
  }
  const validKinds = new Set(['interactive', 'op', 'tran', 'ac', 'dc']);
  const parsed: AnalysisConfig[] = [];
  for (const item of rawAnalyses) {
    if (!isRecord(item) || typeof item.kind !== 'string' || !validKinds.has(item.kind)) continue;
    const params: Record<string, number | string> = {};
    if (isRecord(item.params)) {
      for (const [k, v] of Object.entries(item.params)) {
        if (typeof v === 'string' || typeof v === 'number') {
          params[k] = v;
        }
      }
    }
    parsed.push({ kind: item.kind as AnalysisConfig['kind'], params });
  }
  return parsed.length > 0
    ? parsed
    : DEFAULT_ANALYSES.map((a) => ({ kind: a.kind, params: { ...a.params } }));
}

function normalizeBreadboard(rawBreadboard: unknown): Breadboard {
  if (!isRecord(rawBreadboard)) {
    return { layout: 'half', placements: [], jumperWires: [] };
  }
  const layout = rawBreadboard.layout === 'full' ? 'full' : 'half';
  const placements = Array.isArray(rawBreadboard.placements)
    ? rawBreadboard.placements
        .filter((p): p is { componentId: string; legHoles: Record<string, string> } =>
          isRecord(p) && typeof p.componentId === 'string' && isRecord(p.legHoles)
        )
        .map((p) => ({
          componentId: p.componentId,
          legHoles: Object.fromEntries(
            Object.entries(p.legHoles).filter(([, v]) => typeof v === 'string')
          ),
        }))
    : [];
  const jumperWires = Array.isArray(rawBreadboard.jumperWires)
    ? rawBreadboard.jumperWires
        .filter((j): j is Breadboard['jumperWires'][number] =>
          isRecord(j) &&
          typeof j.id === 'string' &&
          typeof j.startHole === 'string' &&
          typeof j.endHole === 'string' &&
          typeof j.color === 'string' &&
          Array.isArray(j.points) &&
          j.points.every(isValidPoint)
        )
        .map((j) => ({
          id: j.id,
          startHole: j.startHole,
          endHole: j.endHole,
          color: j.color,
          points: j.points.map((pt) => ({ x: pt.x, y: pt.y })),
        }))
    : [];
  return { layout, placements, jumperWires };
}

/**
 * Serializes a Circuit into a versioned `.myeelab.json` document string.
 */
export function serializeCircuit(circuit: Circuit): string {
  const payload: SerializedCircuitFile = {
    format: 'myeelab-circuit',
    version: CIRCUIT_FILE_VERSION,
    exportedAt: new Date().toISOString(),
    circuit,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Parses and validates a `.myeelab.json` string (or bare Circuit JSON) into a normalized Circuit.
 */
export function deserializeCircuit(raw: string): Circuit {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `Invalid JSON file: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  if (!isRecord(parsed)) {
    throw new Error('Invalid circuit file: top-level JSON value must be an object.');
  }

  let rawCircuit: Record<string, unknown>;
  if (parsed.format === 'myeelab-circuit') {
    if (typeof parsed.version === 'number' && parsed.version > CIRCUIT_FILE_VERSION) {
      throw new Error(
        `Unsupported circuit file version (${parsed.version}). Maximum supported version is ${CIRCUIT_FILE_VERSION}.`
      );
    }
    if (!isRecord(parsed.circuit)) {
      throw new Error('Invalid circuit file: missing "circuit" payload.');
    }
    rawCircuit = parsed.circuit;
  } else if ('circuit' in parsed && isRecord(parsed.circuit)) {
    rawCircuit = parsed.circuit;
  } else {
    rawCircuit = parsed;
  }

  const components = validateComponents(rawCircuit.components);
  const wires = validateWires(rawCircuit.wires);
  const analyses = normalizeAnalyses(rawCircuit.analyses);
  const breadboard = normalizeBreadboard(rawCircuit.breadboard);

  const circuit: Circuit = {
    id: typeof rawCircuit.id === 'string' && rawCircuit.id.trim().length > 0 ? rawCircuit.id : uuidv4(),
    name: typeof rawCircuit.name === 'string' && rawCircuit.name.trim().length > 0 ? rawCircuit.name : 'Untitled',
    components,
    wires,
    analyses,
    breadboard,
  };

  if (typeof rawCircuit.customModels === 'string') {
    circuit.customModels = rawCircuit.customModels;
  }
  if (isRecord(rawCircuit.customComponents)) {
    circuit.customComponents = rawCircuit.customComponents as unknown as Circuit['customComponents'];
  }
  if (Array.isArray(rawCircuit.warnings)) {
    circuit.warnings = rawCircuit.warnings.filter((w): w is string => typeof w === 'string');
  }

  return circuit;
}
