import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import DitaDiffViewer from './DitaDiffViewer';
import * as api from '../api/dedup';

vi.mock('../api/dedup');

const MODIFIED_DIFF = {
  identical: false,
  summary: { added: 0, removed: 0, modified: 1, unchanged: 0 },
  changes: [
    {
      type: 'modified',
      element: 'p',
      old_text: 'Java 17',
      new_text: 'Java 21',
      word_diff: [
        { type: 'unchanged', text: 'Java' },
        { type: 'removed', text: '17' },
        { type: 'added', text: '21' },
      ],
    },
  ],
  unified_diff: '--- a\n+++ b\n@@ -1 +1 @@\n-Java 17\n+Java 21\n',
};

describe('DitaDiffViewer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows the exact-duplicate message without fetching an element diff, but still shows the duplicate card', () => {
    render(
      <DitaDiffViewer snapshotId="s1" groupId="1" cheapDiff={{ identical: true }} duplicates={[{ id: '2', path: 'dup.dita', title: 'Comments' }]} />
    );
    expect(screen.getByText(/Exact duplicate/)).toBeInTheDocument();
    expect(screen.getByText('dup.dita')).toBeInTheDocument();
    expect(screen.getByText('Title: Comments')).toBeInTheDocument();
    expect(api.getDitaElementDiff).not.toHaveBeenCalled();
  });

  it('shows a fallback message when no diff is available, but still shows the duplicate card', () => {
    render(
      <DitaDiffViewer snapshotId="s1" groupId="1" cheapDiff={null} duplicates={[{ id: '2', path: 'dup.dita' }]} />
    );
    expect(screen.getByText(/No diff available/)).toBeInTheDocument();
    expect(screen.getByText('dup.dita')).toBeInTheDocument();
    expect(api.getDitaElementDiff).not.toHaveBeenCalled();
  });

  it('auto-loads the side-by-side diff with no click required, and offers no other views', async () => {
    api.getDitaElementDiff.mockResolvedValue(MODIFIED_DIFF);

    render(
      <DitaDiffViewer
        snapshotId="s1"
        groupId="1"
        cheapDiff={{ identical: false, unified_diff: '...' }}
        canonicalPath="ref.dita"
        duplicates={[{ id: '2', path: 'dup.dita' }]}
      />
    );

    // Fetched automatically - no button click needed anywhere in this flow.
    await waitFor(() => expect(api.getDitaElementDiff).toHaveBeenCalledWith('s1', '1', '2'));

    // Canonical (left) and duplicate (right) land in the same row.
    const oldText = await screen.findByText('17');
    const row = oldText.closest('tr');
    expect(row.cells[1]).toHaveTextContent('Java 17');
    expect(row.cells[3]).toHaveTextContent('Java 21');
    expect(screen.getByText('Canonical')).toBeInTheDocument();
    expect(screen.getByText('ref.dita')).toBeInTheDocument();
    expect(screen.queryByText('Unified Diff')).not.toBeInTheDocument();
    expect(screen.queryByText('Element View')).not.toBeInTheDocument();
  });

  it('auto-loads every duplicate in the group, not just the first', async () => {
    api.getDitaElementDiff.mockResolvedValue(MODIFIED_DIFF);

    render(
      <DitaDiffViewer
        snapshotId="s1"
        groupId="1"
        cheapDiff={{ identical: false, unified_diff: '...' }}
        duplicates={[{ id: '2', path: 'dup-a.dita' }, { id: '3', path: 'dup-b.dita' }]}
      />
    );

    await waitFor(() => expect(api.getDitaElementDiff).toHaveBeenCalledWith('s1', '1', '2'));
    await waitFor(() => expect(api.getDitaElementDiff).toHaveBeenCalledWith('s1', '1', '3'));
    expect(api.getDitaElementDiff).toHaveBeenCalledTimes(2);
  });
});
