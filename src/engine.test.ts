import { describe, it, expect } from 'vitest';
import { averageSearchPath, count, findMax, findMin, height, inorder, insert, internalCount, leafCount, levelorder, nodeDepth, remove, removeBST, search, validate, validateBST, type Node } from './engine';
import { generateCppProgram, groupTreeOperations } from './generateCpp';

describe('AVL engine', () => {
  it.each([[30, 20, 10], [10, 20, 30], [30, 10, 20], [10, 30, 20]])('balances rotation sequence %#', (...values: number[]) => {
    let r: Node | null = null; for (const v of values) r = insert(r, v);
    expect(r?.value).toBe(20); expect(validate(r)).toBe(true);
  });
  it('handles deletion and negative and zero keys', () => {
    let r: Node | null = null; for (const x of [-3, 0, 8, 4, 2, 9, 1]) r = insert(r, x);
    r = remove(r, 8); expect(validate(r)).toBe(true); expect(inorder(r)).toEqual([-3, 0, 1, 2, 4, 9]); expect(height(null)).toBe(0);
  });
  it('searches and traverses', () => {
    let r: Node | null = null; for (const x of [2, 1, 3]) r = insert(r, x);
    expect(search(r, 3)).toEqual([2, 3]); expect(levelorder(r)).toEqual([2, 1, 3]);
  });
  it('rejects duplicate keys', () => expect(() => insert(insert(null, 4), 4)).toThrow(/already/));
  it('reports accurate structural analysis', () => {
    let r: Node | null = null; for (const x of [4, 2, 6, 1, 3, 5, 7]) r = insert(r, x);
    expect(count(r)).toBe(7); expect(leafCount(r)).toBe(4); expect(internalCount(r)).toBe(3);
    expect(findMin(r)).toBe(1); expect(findMax(r)).toBe(7); expect(nodeDepth(r, 5)).toBe(2);
    expect(averageSearchPath(r)).toBeCloseTo(2.43, 2); expect(validateBST(r)).toBe(true);
  });
  it('separates BST validity from AVL validity', () => {
    let r: Node | null = null; for (const v of [1, 2, 3, 4]) r = insert(r, v, false);
    expect(validateBST(r)).toBe(true); expect(validate(r)).toBe(false); r = removeBST(r, 4); expect(inorder(r)).toEqual([1, 2, 3]); expect(validateBST(r)).toBe(true);
  });
  it('preserves invariants through deterministic mixed stress operations', () => {
    let r: Node | null = null; const keys: number[] = []; let seed = 0x51f15e;
    for (let i = 0; i < 250; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; const v = (seed % 4001) - 2000; if (!keys.includes(v)) { keys.push(v); r = insert(r, v); expect(validate(r)).toBe(true); expect(count(r)).toBe(keys.length); } }
    for (const v of keys.filter((_, i) => i % 3 === 0)) { r = remove(r, v); expect(validate(r)).toBe(true); }
  });
  it('generates a complete C++ program that replays operations and optional reports', () => {
    const operations = groupTreeOperations([
      { type: 'insert-start', value: 30, detail: 'AVL' },
      { type: 'created', value: 30 },
      { type: 'insert-start', value: 10, detail: 'AVL' },
      { type: 'visited', value: 30, detail: 'go left' },
      { type: 'created', value: 10 },
      { type: 'delete-start', value: 30, detail: 'AVL' },
      { type: 'deleted', value: 30 },
    ]);
    const code = generateCppProgram(operations, { height: true, depth: true, balance: true, traversals: true });
    expect(code.startsWith('#include <algorithm>\n#include <iostream>')).toBe(true);
    expect(code).toContain('root = insertNode(root, 30, true);');
    expect(code).toContain('root = eraseNode(root, 30, true);');
    expect(code).toContain('path: 30.left');
    expect(code).toContain('left='); expect(code).toContain('right=');
    expect(code).toContain('height='); expect(code).toContain('depth='); expect(code).toContain('balance=');
    expect(code).toContain('void levelorder(Node* root)'); expect(code).toContain('destroyTree(root);');
    const minimal = generateCppProgram(operations.slice(0, 2), { height: false, depth: false, balance: false, traversals: false });
    expect(minimal).not.toContain('depth='); expect(minimal).not.toContain('balance='); expect(minimal).not.toContain('void inorder(');
  });
});
