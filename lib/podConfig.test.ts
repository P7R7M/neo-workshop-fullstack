import { describe, it, expect } from 'vitest';
import { POD_MARKETS } from './podConfig';
import type { PodMarket } from './podConfig';

describe('podConfig', () => {
  it('POD_MARKETS is an array; learners add pod entries in podConfig.ts', () => {
    expect(Array.isArray(POD_MARKETS)).toBe(true);
    for (const entry of POD_MARKETS) {
      expect(entry.owner).toBeTruthy();
      expect(entry.marketAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
      expect(entry.tokenAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
    }
  });

  it('PodMarket type enforces the required shape', () => {
    const example: PodMarket = {
      owner: 'Alice',
      marketAddress: '0x1234567890abcdef1234567890abcdef12345678',
      tokenAddress: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd',
    };
    expect(example.owner).toBe('Alice');
    expect(example.marketAddress).toMatch(/^0x/);
    expect(example.tokenAddress).toMatch(/^0x/);
  });
});
