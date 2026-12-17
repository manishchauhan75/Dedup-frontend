import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { getActivity, downloadArchive } from '../api/dedup';
import StatusBadge from '../components/StatusBadge';
import Loader from '../components/Loader';
import { formatDate } from '../utils/formatters';

const MODULE_LABEL = { dita: 'DITA', images: 'Image' };
const ARCHIVE_DIR = { dita: 'archive_topics', images: 'archive_images' };

// The API returns one item per user action - a promotion's reference
// updates and archives are folded into its "promote" item. The remaining
// actions only appear on historical rows the server couldn't fold.
const ACTION_LABEL = {
  promote: 'Promoted',
  dismiss: 'Dismissed',
  reject: 'Dismissed', // historical rows recorded before this action was renamed
  mark_reviewed: 'Marked Reviewed',
  reference_update: 'Reference Updated',
  archive: 'Archived',
  delete: 'Archived', // historical rows recorded before this action was renamed
  purge_archive: 'Purged', // historical rows - the purge API has been removed
};

// details.SOA.global_path, details.updated_References and details.errors -
// global_path is null for anything but a successful promote.
const ActivityDetails = ({ details, expanded, onToggle }) => {
  const globalPath = details?.SOA?.global_path;
  const referenceCount = details?.SOA?.number_of_reference_paths_updated ?? 0;
  const references = details?.updated_References ?? [];
  const errors = details?.errors ?? [];

  if (!globalPath && references.length === 0 && errors.length === 0) {
    return <span className="text-gray-500">—</span>;
  }

  return (
    <div className="space-y-1">
      {globalPath && (
        <p>
          <span className="text-gray-500">Global: </span>
          <span className="text-gray-800">{globalPath}</span>
        </p>
      )}
      {globalPath && (
        <p className="text-gray-500">
          {referenceCount} reference{referenceCount === 1 ? '' : 's'} updated
          {references.length > 0 && (
            <button onClick={onToggle} className="ml-2 text-brand hover:text-brand-hover">
              {expanded ? 'Hide' : 'Show'}
            </button>
          )}
        </p>
      )}
      {expanded && references.length > 0 && (
        <ul className="list-disc list-inside text-gray-700">
          {references.map((ref, i) => (
            // reference_path is null for updates recorded before the
            // referencing file was captured. canonical_path normally equals
            // the global path, so it's only shown when it differs.
            <li key={i}>
              {ref.reference_path || 'Unknown file (recorded before it was tracked)'}
              {ref.canonical_path && ref.canonical_path !== globalPath && (
                <span className="text-gray-500"> → {ref.canonical_path}</span>
              )}
            </li>
          ))}
        </ul>
      )}
      {errors.length > 0 && (
        <ul className="text-red-700">
          {errors.map((error, i) => (
            <li key={i}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
};

const ActivityPage = () => {
  const { snapshotId, module } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [expanded, setExpanded] = useState(() => new Set());

  const toggleExpanded = (index) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const fetchActivity = async () => {
    try {
      const result = await getActivity(snapshotId, module);
      setData(result);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to fetch activity');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    setExpanded(new Set());
    fetchActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshotId, module]);

  // Files are archived by promotion itself - there is no separate archive
  // action; this only downloads what's already in the archive folder.
  const handleDownload = async () => {
    setDownloading(true);
    try {
      const filename = await downloadArchive(snapshotId, module);
      toast.success(`Downloaded ${filename}`);
    } catch (error) {
      // 404 = archive directory missing or empty: nothing to download yet.
      if (error.response?.status === 404) {
        toast(error.response.data?.detail || `Nothing archived in ${ARCHIVE_DIR[module]} yet.`);
      } else {
        toast.error(error.response?.data?.detail || 'Download failed');
      }
    } finally {
      setDownloading(false);
    }
  };

  if (loading) return <Loader />;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          onClick={() => navigate(`/snapshots/${snapshotId}`)}
          className="flex items-center space-x-2 text-gray-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Overview</span>
        </button>

        <div className="page-banner flex justify-between items-start flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{MODULE_LABEL[module]} Activity</h1>
            <p className="text-gray-600 mt-1">Snapshot: {snapshotId}</p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center space-x-2 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-40 text-gray-800 px-4 py-2 rounded-lg transition-colors"
              title={`Downloads everything in ${ARCHIVE_DIR[module]} for this workspace as a ZIP — archived files are kept`}
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? 'Preparing ZIP…' : 'Download Archived Copies'}</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto max-h-[32rem]">
            <table className="w-full">
              <thead className="bg-canvas sticky top-0">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Group</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Details</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Message / Reason</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data.activity.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                      No activity recorded yet for this module.
                    </td>
                  </tr>
                )}
                {/* Items have no id of their own; the list is fixed until the
                    next fetch, so the index is a stable key. */}
                {data.activity.map((entry, index) => (
                  <tr key={index} className="hover:bg-brand-soft/40 align-top">
                    <td className="px-6 py-3 text-sm text-gray-900 font-medium">{ACTION_LABEL[entry.action] || entry.action}</td>
                    <td className="px-6 py-3 text-sm text-gray-700">{entry.group_id ?? 'N/A'}</td>
                    <td className="px-6 py-3 text-sm text-gray-700">
                      {MODULE_LABEL[entry.entity_type] || entry.entity_type || MODULE_LABEL[module]}
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-700">{entry.user_id ?? '—'}</td>
                    <td className="px-6 py-3 text-sm whitespace-nowrap">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="px-6 py-3 text-sm break-all max-w-sm">
                      <ActivityDetails
                        details={entry.details}
                        expanded={expanded.has(index)}
                        onToggle={() => toggleExpanded(index)}
                      />
                    </td>
                    <td className="px-6 py-3 text-sm text-gray-700 break-all max-w-xs">{entry.message || '—'}</td>
                    <td className="px-6 py-3 text-sm text-gray-500 whitespace-nowrap">{formatDate(entry.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityPage;
