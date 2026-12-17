import { describe, it, expect } from 'vitest';
import { toSideBySideRows } from './sideBySideDiff';

describe('toSideBySideRows', () => {
  it('pairs edits, keeps context on both sides and tracks line numbers', () => {
    const rows = toSideBySideRows('--- a\n+++ b\n@@ -5,3 +7,2 @@\n ctx\n-Java 17!\n-gone\n+Java 21!\n');
    expect(rows).toHaveLength(4);
    expect(rows[0]).toEqual({ type: 'gap', hidden: 4 });
    expect(rows[1].left).toMatchObject({ no: 5, text: 'ctx', changed: false });
    expect(rows[1].right).toMatchObject({ no: 7, text: 'ctx', changed: false });
    expect(rows[2].left).toMatchObject({ no: 6, segments: ['Java ', '17', '!'] });
    expect(rows[2].right).toMatchObject({ no: 8, segments: ['Java ', '21', '!'] });
    expect(rows[3].left.text).toBe('gone');
    expect(rows[3].right).toBeNull();
  });

  it('does not mistake changed lines starting with -- or ++ for file headers', () => {
    const rows = toSideBySideRows('--- a\n+++ b\n@@ -1 +1 @@\n--- x\n+++ y\n');
    expect(rows[0].left.text).toBe('-- x');
    expect(rows[0].right.text).toBe('++ y');
  });

  it('counts the identical lines hidden between two changes', () => {
    const rows = toSideBySideRows('--- a\n+++ b\n@@ -1 +1 @@\n-a\n+b\n@@ -10 +10 @@\n-c\n+d\n');
    expect(rows.map((r) => r.hidden ?? r.left.no)).toEqual([1, 8, 10]);
  });

  it('returns no rows for an empty diff', () => {
    expect(toSideBySideRows('')).toEqual([]);
    expect(toSideBySideRows(undefined)).toEqual([]);
  });
});
