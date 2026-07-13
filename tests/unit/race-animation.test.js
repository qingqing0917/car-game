import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const styles = readFileSync(new URL('../../style.css', import.meta.url), 'utf8');

describe('legacy race motion', () => {
  it('keeps the car stable during normal racing', () => {
    expect(styles).not.toMatch(/\.racing\s+\.racer\s+\.car-holder\s*\{[^}]*carBounce/);
    expect(styles).not.toContain('@keyframes carBounce');
  });
});
