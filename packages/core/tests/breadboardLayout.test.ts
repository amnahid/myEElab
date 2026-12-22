import { describe, it, expect } from 'vitest';
import { getHolePosition, HOLES } from '../src/editor/breadboardLayout';
import { getBreadboardGroup } from '../src/engine/breadboardSync';

describe('breadboardLayout & power rail connectivity', () => {
  it('computes finite coordinates for all standard holes and all 4 power rails (including negative rails)', () => {
    for (const hole of HOLES) {
      const pos = getHolePosition(hole.id);
      expect(pos, `Expected valid position for hole ${hole.id}`).not.toBeNull();
      expect(Number.isFinite(pos!.x), `Expected finite x for ${hole.id}`).toBe(true);
      expect(Number.isFinite(pos!.y), `Expected finite y for ${hole.id}`).toBe(true);
    }

    const leftNeg = getHolePosition('pwr-left---0')!;
    const leftPos = getHolePosition('pwr-left-+-0')!;
    const rightPos = getHolePosition('pwr-right-+-10')!;
    const rightNeg = getHolePosition('pwr-right---29')!;

    expect(leftNeg.x).toBe(20);
    expect(leftPos.x).toBe(35);
    expect(rightPos.x).toBe(265);
    expect(rightNeg.x).toBe(280);
    expect(getHolePosition('pwr-left---15')!.y).toBeGreaterThan(leftNeg.y);
  });

  it('groups holes along the same power rail into one electrical group while separating + and - rails', () => {
    expect(getBreadboardGroup('pwr-left---0')).toBe('pwr-left--');
    expect(getBreadboardGroup('pwr-left---15')).toBe('pwr-left--');
    expect(getBreadboardGroup('pwr-left-+-0')).toBe('pwr-left-+');
    expect(getBreadboardGroup('pwr-left-+-15')).toBe('pwr-left-+');

    expect(getBreadboardGroup('pwr-left---0')).toBe(getBreadboardGroup('pwr-left---29'));
    expect(getBreadboardGroup('pwr-left---0')).not.toBe(getBreadboardGroup('pwr-left-+-0'));
    expect(getBreadboardGroup('pwr-right---0')).not.toBe(getBreadboardGroup('pwr-left---0'));
  });
});
