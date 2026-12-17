import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, XCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { compareGroup, promoteGroups, dismissGroups, markReviewed } from '../api/dedup';
import StatusBadge from '../components/StatusBadge';
import MatchBadge from '../components/MatchBadge';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import DitaContentViewer from '../components/DitaContentViewer';
import DitaDiffViewer from '../components/DitaDiffViewer';
import ImagePreview from '../components/ImagePreview';
import ImageDiffViewer from '../components/ImageDiffViewer';
import { toastGroupResult } from '../utils/groupResultToast';

const MODULE_LABEL = { dita: 'DITA', images: 'Image' };

const CARD_TONE = {
  reference: { card: 'bg-brand-soft border-brand', dot: 'bg-brand', label: 'text-brand' },
  duplicate: { card: 'bg-red-50 border-red-200', dot: 'bg-red-500', label: 'text-red-800' },
};

const EntityDetailCard = ({ label, tone, entity, module, snapshotId }) => (
  <div className={`rounded-lg border p-5 ${CARD_TONE[tone].card}`}>
    <p className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider mb-3 ${CARD_TONE[tone].label}`}>
      <span className={`w-2.5 h-2.5 rounded-full ${CARD_TONE[tone].dot}`} />
      {label}
    </p>
    {entity ? (
      <div className="space-y-1 text-sm">
        <p className="text-gray-900 break-all font-semibold">{entity.path || entity.id}</p>
        {entity.title && <p className="text-gray-500">Title: {entity.title}</p>}
        {entity.sha256 && <p className="text-gray-500 font-mono text-xs break-all">sha256: {entity.sha256}</p>}
        {(entity.width || entity.height) && (
          <p className="text-gray-500">{entity.width || '?'} x {entity.height || '?'}</p>
        )}
        {entity.size_bytes != null && <p className="text-gray-500">{(entity.size_bytes / 1024).toFixed(1)} KB</p>}
        {entity.phash && <p className="text-gray-500 font-mono text-xs">phash: {entity.phash}</p>}

        {module === 'dita' && <DitaContentViewer snapshotId={snapshotId} topicId={entity.id} />}
        {module === 'images' && (
          <div className="mt-3">
            <ImagePreview snapshotId={snapshotId} objectId={entity.id} alt={entity.path} />
          </div>
        )}
      </div>
    ) : (
      <p className="text-gray-500 text-sm">N/A</p>
    )}
  </div>
);

const ComparePage = () => {
  const { snapshotId, module, groupId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dismissOpen, setDismissOpen] = useState(false);

  const fetchCompare = async () => {
    try {
      const result = await compareGroup(snapshotId, module, groupId);
      setData(result);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to fetch comparison');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchCompare();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshotId, module, groupId]);

  const applyResult = (result, verb) => {
    result.results.forEach((r) =>
      toastGroupResult(r.status === 'success' && !r.message ? { ...r, message: `Group ${r.group_id} ${verb}` } : r)
    );
    fetchCompare();
  };

  const runPromote = async () => {
    setBusy(true);
    try {
      applyResult(await promoteGroups(snapshotId, module, [Number(groupId)]), 'promoted');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to promote');
    } finally {
      setBusy(false);
    }
  };

  const runMarkReviewed = async () => {
    setBusy(true);
    try {
      applyResult(await markReviewed(snapshotId, module, [Number(groupId)]), 'marked reviewed');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to mark reviewed');
    } finally {
      setBusy(false);
    }
  };

  const handleDismissConfirm = async (reason) => {
    setBusy(true);
    try {
      applyResult(await dismissGroups(snapshotId, module, [Number(groupId)], reason), 'dismissed');
      setDismissOpen(false);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to dismiss');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          onClick={() => navigate(`/snapshots/${snapshotId}/${module}/groups`)}
          className="flex items-center space-x-2 text-gray-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Duplicate Groups</span>
        </button>

        <div className="page-banner flex justify-between items-start flex-wrap gap-4">
          <div className="flex items-center space-x-3 flex-wrap">
            <h1 className="text-2xl font-bold text-gray-900">
              {MODULE_LABEL[module]} Group #{data.group_id}
            </h1>
            <MatchBadge matchPercentage={data.match_percentage} matchType={data.match_type} />
            <StatusBadge status={data.status} />
          </div>
          <div className="flex items-center space-x-3 flex-wrap gap-y-2">
            {(data.available_actions || []).includes('promote') && (
              <button
                disabled={busy}
                onClick={runPromote}
                className="flex items-center space-x-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Promote</span>
              </button>
            )}
            {(data.available_actions || []).includes('dismiss') && (
              <button
                disabled={busy}
                onClick={() => setDismissOpen(true)}
                className="flex items-center space-x-2 bg-red-100 border border-red-200 hover:bg-red-200 disabled:opacity-50 text-red-700 px-4 py-2 rounded-lg transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Dismiss</span>
              </button>
            )}
            {(data.available_actions || []).includes('review') && (
              <button
                disabled={busy}
                onClick={runMarkReviewed}
                className="flex items-center space-x-2 bg-blue-50 border border-blue-200 hover:bg-blue-100 disabled:opacity-50 text-blue-700 px-4 py-2 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>Mark Reviewed</span>
              </button>
            )}
            {!data.can_decide && (
              <span className="text-sm text-orange-700 bg-orange-500/10 px-4 py-2 rounded-lg">
                Only duplicate groups at or above the match threshold can be promoted or dismissed — review only
              </span>
            )}
          </div>
        </div>

        {data.status === 'dismissed' && data.dismiss_reason && (
          <div className="bg-white rounded-xl p-4 border border-red-500/30">
            <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Dismissal Reason</p>
            <p className="text-sm text-gray-700">{data.dismiss_reason}</p>
          </div>
        )}

        {module === 'dita' ? (
          <>
            <EntityDetailCard label="Canonical" tone="reference" entity={data.reference} module={module} snapshotId={snapshotId} />
            <DitaDiffViewer
              snapshotId={snapshotId}
              groupId={groupId}
              cheapDiff={data.diff}
              canonicalPath={data.reference?.path || data.reference?.id}
              duplicates={data.duplicates}
            />
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <EntityDetailCard label="Canonical" tone="reference" entity={data.reference} module={module} snapshotId={snapshotId} />
            {data.duplicates.map((d) => (
              <EntityDetailCard key={d.id} label="Duplicate" tone="duplicate" entity={d} module={module} snapshotId={snapshotId} />
            ))}
          </div>
        )}

        {module === 'images' && data.reference && data.duplicates.length > 0 && (
          <ImageDiffViewer
            snapshotId={snapshotId}
            groupId={groupId}
            reference={data.reference}
            duplicates={data.duplicates}
            matchType={data.match_type}
          />
        )}
      </div>

      <ConfirmDialog
        open={dismissOpen}
        title="Dismiss group with reason?"
        message="This permanently marks the group as dismissed — it will never be promoted or re-surfaced for decision. No file is moved, deleted, or modified."
        confirmLabel="Dismiss"
        loading={busy}
        reasonRequired
        reasonLabel="Dismissal reason (required)"
        reasonPlaceholder="e.g. These files are intentionally different and should not be treated as duplicates."
        onConfirm={handleDismissConfirm}
        onCancel={() => setDismissOpen(false)}
      />
    </div>
  );
};

export default ComparePage;
