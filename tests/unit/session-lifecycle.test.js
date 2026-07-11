import { describe, expect, it } from 'vitest';
import { createDisposalStack } from '../../race3d/session.js';

describe('race session lifecycle', () => {
  it('disposes resources once in reverse ownership order', () => {
    const calls = [];
    const stack = createDisposalStack();
    stack.use({ dispose: () => calls.push('first') });
    stack.use({ dispose: () => calls.push('second') });
    stack.dispose();
    stack.dispose();
    expect(calls).toEqual(['second', 'first']);
  });
});
