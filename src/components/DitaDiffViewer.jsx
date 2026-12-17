import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { getDitaElementDiff } from '../api/dedup';
import DitaContentViewer from './DitaContentViewer';
import { toSideBySideRows } from '../utils/sideBySideDiff';

const SIDE_TONE = {
  left: { line: 'bg-red-50 text-red-800', mark: 'bg-red-200 rounded-sm', sign: '-' },
  right: { line: 'bg-green-50 text-green-800', mark: 'bg-green-200 rounded-sm', sign: '+' },
};

// One side of a row: line number cell + text cell.
const SideCells = ({ side, cell }) => {
  const tone = SIDE_TONE[side];
  const edge = side === 'right' ? 'border-l border-gray-200' : '';
  if (!cell) return <td colSpan={2} className={`bg-gray-100 ${edge}`} />;
  const color = cell.changed ? tone.line : 'text-gray-700';
  return (
    <>
      <td className={`select-none text-right align-top px-2 text-gray-500 ${edge} ${cell.changed ? tone.line : ''}`}>
        {cell.no}
        {cell.changed ? ` ${tone.sign}` : '  '}
      </td>
      <td className={`align-top pr-3 whitespace-pre-wrap [overflow-wrap:anywhere] ${color}`}>
        {cell.segments ? (
          <>
            {cell.segments[0]}
            {cell.segments[1] && <span className={tone.mark}>{cell.segments[1]}</span>}
            {cell.segments[2]}
          </>
        ) : (
          cell.text || ' '
        )}
      </td>
    </>
  );
};

// Both files in full: canonical on the left, duplicate on the right. Long lines wrap, so both
// sides of a row always stay level.
const SideBySideDiff = ({ unifiedDiff, canonicalPath, duplicatePath }) => {
  const rows = useMemo(() => toSideBySideRows(unifiedDiff), [unifiedDiff]);
  if (rows.length === 0) return <p className="text-sm text-gray-500">No line-level changes to show.</p>;

  return (
    <div className="max-h-[80vh] overflow-auto rounded-lg border border-gray-200 bg-white">
      <table className="w-full min-w-[48rem] table-fixed border-separate border-spacing-0 text-xs font-mono leading-5">
        <colgroup>
          <col className="w-14" />
          <col />
          <col className="w-14" />
          <col />
        </colgroup>
        <thead className="sticky top-0 font-sans text-left">
          <tr>
            <th colSpan={2} className="bg-brand-soft border-b border-gray-200 px-3 py-2 align-top font-normal">
              <span className="block font-bold uppercase tracking-wider text-brand">Canonical</span>
              <span className="block break-all text-gray-700">{canonicalPath}</span>
            </th>
            <th colSpan={2} className="bg-red-50 border-b border-l border-gray-200 px-3 py-2 align-top font-normal">
              <span className="block font-bold uppercase tracking-wider text-red-800">Duplicate</span>
              <span className="block break-all text-gray-700">{duplicatePath}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) =>
            row.type === 'gap' ? (
              <tr key={i}>
                <td colSpan={4} className="bg-sky-50 text-sky-800 px-3 py-1 font-sans text-center">
                  {row.hidden} identical {row.hidden === 1 ? 'line' : 'lines'} hidden
                </td>
              </tr>
            ) : (
              <tr key={i}>
                <SideCells side="left" cell={row.left} />
                <SideCells side="right" cell={row.right} />
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
};

// One duplicate's full card — metadata + optional raw content + its diff
// vs the reference, all in one place (not split across a separate "compare"
// grid and a separate "diff" list elsewhere on the page). The diff itself
// is fetched and shown automatically, side by side (canonical left,
// duplicate right). No click is required to see the diff.
const DuplicateDiffPanel = ({ snapshotId, groupId, canonicalPath, duplicate, skipDiff, skipMessage }) => {
  const [diff, setDiff] = useState(null);
  const [loading, setLoading] = useState(!skipDiff);

  useEffect(() => {
    if (skipDiff) return undefined;
    let cancelled = false;
    setLoading(true);
    getDitaElementDiff(snapshotId, groupId, duplicate.id)
      .then((result) => {
        if (!cancelled) setDiff(result);
      })
      .catch((err) => {
        if (!cancelled) toast.error(err.response?.data?.detail || 'Failed to load diff');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshotId, groupId, duplicate.id, skipDiff]);

  return (
    <div className="bg-white rounded-lg border border-red-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-red-200 bg-red-50 space-y-1">
        <p className="flex items-center gap-2 text-red-800 text-xs font-bold uppercase tracking-wider">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          Duplicate
        </p>
        <p className="text-gray-900 break-all font-medium">{duplicate.path || duplicate.id}</p>
        {duplicate.title && <p className="text-gray-500 text-sm">Title: {duplicate.title}</p>}
        {duplicate.sha256 && <p className="text-gray-500 font-mono text-xs break-all">sha256: {duplicate.sha256}</p>}
        {duplicate.size_bytes != null && <p className="text-gray-500 text-sm">{(duplicate.size_bytes / 1024).toFixed(1)} KB</p>}
        <DitaContentViewer snapshotId={snapshotId} topicId={duplicate.id} />
      </div>
      <div className="p-4">
        {skipDiff && <p className="text-sm text-gray-500">{skipMessage}</p>}

        {!skipDiff && loading && <p className="text-sm text-gray-500">Loading diff…</p>}

        {!skipDiff && !loading && diff && diff.identical && (
          <p className="text-sm text-green-700">Exact duplicate — no differences found.</p>
        )}

        {!skipDiff && !loading && diff && diff.error && <p className="text-sm text-red-700">{diff.error}</p>}

        {!skipDiff && !loading && diff && !diff.identical && !diff.error && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2 py-1 rounded bg-green-500/10 text-green-700">Added: {diff.summary?.added ?? 0}</span>
              <span className="px-2 py-1 rounded bg-red-500/10 text-red-700">Removed: {diff.summary?.removed ?? 0}</span>
              <span className="px-2 py-1 rounded bg-yellow-500/10 text-yellow-800">Modified: {diff.summary?.modified ?? 0}</span>
              <span className="px-2 py-1 rounded bg-gray-100 text-gray-700">Unchanged: {diff.summary?.unchanged ?? 0}</span>
            </div>

            <SideBySideDiff
              unifiedDiff={diff.unified_diff}
              canonicalPath={canonicalPath}
              duplicatePath={duplicate.path || duplicate.id}
            />
          </div>
        )}
      </div>
    </div>
  );
};

// cheapDiff: the eager, inexpensive `diff` field from compareGroup() —
// {identical: true} or {identical: false, unified_diff} or {error}. Since
// every duplicate in a group is diffed against the SAME reference, this
// group-wide check reliably predicts every pair's outcome — used to skip
// the expensive per-duplicate fetch entirely when we already cheaply know
// the answer (exact groups, or a reference whose content isn't diffable),
// while still always rendering every duplicate's metadata/content card.
const DitaDiffViewer = ({ snapshotId, groupId, cheapDiff, canonicalPath, duplicates }) => {
  let skipDiff = false;
  let skipMessage = null;

  if (!cheapDiff) {
    skipDiff = true;
    skipMessage = 'No diff available — normalized content wasn\'t captured for this topic (re-run detection on this snapshot to enable diffing).';
  } else if (cheapDiff.identical) {
    skipDiff = true;
    skipMessage = 'Exact duplicate — no differences found.';
  } else if (cheapDiff.error) {
    skipDiff = true;
    skipMessage = cheapDiff.error;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-6 py-3 border-b border-gray-200">
        <h3 className="text-gray-900 font-semibold">Content Diff</h3>
      </div>
      <div className="p-4 space-y-4">
        {duplicates.map((d) => (
          <DuplicateDiffPanel
            key={d.id}
            snapshotId={snapshotId}
            groupId={groupId}
            canonicalPath={canonicalPath}
            duplicate={d}
            skipDiff={skipDiff}
            skipMessage={skipMessage}
          />
        ))}
      </div>
    </div>
  );
};

export default DitaDiffViewer;
