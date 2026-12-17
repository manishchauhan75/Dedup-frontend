// Turns a unified diff into rows for a left (canonical) / right (duplicate)
// view. Each row is { type: 'gap', hidden } (identical lines
// the diff leaves out) or { type: 'line', left, right },
// where a side is { no, text, changed, segments? } or null (no counterpart).

// Splits a changed pair into [same start, differing middle, same end].
const splitChange = (a, b) => {
  const max = Math.min(a.length, b.length);
  let start = 0;
  while (start < max && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < max - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  const cut = (s) => [s.slice(0, start), s.slice(start, s.length - end), s.slice(s.length - end)];
  return [cut(a), cut(b)];
};

export const toSideBySideRows = (unifiedDiff) => {
  const rows = [];
  let removed = [];
  let added = [];
  let leftNo = 1;
  let rightNo = 1;
  let inHunk = false;

  // A run of removals followed by additions is one edit: pair them by position.
  const flush = () => {
    for (let i = 0; i < Math.max(removed.length, added.length); i += 1) {
      const left = removed[i] || null;
      const right = added[i] || null;
      if (left && right) [left.segments, right.segments] = splitChange(left.text, right.text);
      rows.push({ type: 'line', left, right });
    }
    removed = [];
    added = [];
  };

  (unifiedDiff || '').replace(/\r?\n$/, '').split(/\r?\n/).forEach((line) => {
    const hunk = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      flush();
      const hidden = Number(hunk[1]) - leftNo;
      if (hidden > 0) rows.push({ type: 'gap', hidden });
      leftNo = Number(hunk[1]);
      rightNo = Number(hunk[2]);
      inHunk = true;
      return;
    }
    // Skips the ---/+++ file header and "\ No newline at end of file".
    if (!inHunk || line.startsWith('\\')) return;

    const text = line.slice(1);
    if (line.startsWith('-')) {
      if (added.length) flush();
      removed.push({ no: leftNo++, text, changed: true });
    } else if (line.startsWith('+')) {
      added.push({ no: rightNo++, text, changed: true });
    } else {
      flush();
      rows.push({
        type: 'line',
        left: { no: leftNo++, text, changed: false },
        right: { no: rightNo++, text, changed: false },
      });
    }
  });
  flush();
  return rows;
};
