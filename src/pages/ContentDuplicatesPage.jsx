import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDitaContentDuplicates } from '../api/dedup';
import MatchBadge from '../components/MatchBadge';
import ElementTypeBadge from '../components/ElementTypeBadge';
import Loader from '../components/Loader';
import { formatNumber } from '../utils/formatters';

const MATCH_TYPES = ['exact', 'near'];

const ContentDuplicatesPage = () => {
  const { snapshotId } = useParams();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [elementTypeFilter, setElementTypeFilter] = useState('all');
  const [matchTypeFilter, setMatchTypeFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    getDitaContentDuplicates(snapshotId)
      .then(setGroups)
      .catch(() => toast.error('Failed to fetch content duplicates'))
      .finally(() => setLoading(false));
  }, [snapshotId]);

  const elementTypes = useMemo(
    () => [...new Set(groups.map((g) => g.element_type))].sort(),
    [groups]
  );

  const filteredGroups = groups.filter(
    (g) =>
      (elementTypeFilter === 'all' || g.element_type === elementTypeFilter) &&
      (matchTypeFilter === 'all' || g.match_type === matchTypeFilter)
  );

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <button
          onClick={() => navigate(`/snapshots/${snapshotId}`)}
          className="flex items-center space-x-2 text-gray-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Overview</span>
        </button>

        <div className="page-banner">
          <h1 className="text-2xl font-bold text-gray-900">DITA Content Reuse Candidates</h1>
          <p className="text-gray-600 mt-1">
            Snapshot: {snapshotId} &bull; {formatNumber(groups.length)} duplicate content group(s) found
          </p>
          <p className="text-gray-600 text-sm mt-1">
            Read-only report of duplicate/near-duplicate paragraphs, list items, tables, steps and notes
            across topics — independent of whether the topics themselves are duplicates. There is no
            promote/dismiss action here.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-600 uppercase tracking-wider mr-1">Element:</span>
          <button
            onClick={() => setElementTypeFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              elementTypeFilter === 'all' ? 'bg-brand text-white' : 'bg-gray-200 text-gray-600 hover:text-brand'
            }`}
          >
            All
          </button>
          {elementTypes.map((type) => (
            <button
              key={type}
              onClick={() => setElementTypeFilter(type)}
              className={`transition-opacity ${elementTypeFilter === type ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}
            >
              <ElementTypeBadge elementType={type} />
            </button>
          ))}

          <span className="text-xs text-gray-500 uppercase tracking-wider ml-4 mr-1">Match:</span>
          <button
            onClick={() => setMatchTypeFilter('all')}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              matchTypeFilter === 'all' ? 'bg-brand text-white' : 'bg-gray-200 text-gray-600 hover:text-brand'
            }`}
          >
            All
          </button>
          {MATCH_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setMatchTypeFilter(type)}
              className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                matchTypeFilter === type ? 'bg-brand text-white' : 'bg-gray-200 text-gray-600 hover:text-brand'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {filteredGroups.length === 0 ? (
          <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
            <p className="text-gray-500">
              {groups.length === 0
                ? 'No duplicate content found for this snapshot.'
                : 'No groups match the selected filters.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredGroups.map((group) => (
              <div
                key={`${group.element_type}-${group.group_number}`}
                className={`bg-white rounded-xl border border-gray-200 border-l-4 overflow-hidden ${
                  group.match_type === 'exact' ? 'border-l-purple-500' : 'border-l-amber-400'
                }`}
              >
                <div className="px-6 py-3 border-b border-gray-200 bg-canvas flex items-center flex-wrap gap-3">
                  <h3 className="text-lg font-semibold text-gray-900">Group #{group.group_number}</h3>
                  <ElementTypeBadge elementType={group.element_type} />
                  <MatchBadge matchPercentage={group.similarity} matchType={group.match_type} />
                  <span className="text-xs text-gray-500">{group.members.length} occurrences</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-canvas">
                      <tr>
                        <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Topic</th>
                        <th className="px-6 py-2 text-left text-xs font-medium text-gray-500 uppercase">Content</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {group.members.map((m) => (
                        <tr key={m.id} className="hover:bg-brand-soft/40">
                          <td className="px-6 py-2 text-sm text-gray-700 break-all align-top">
                            {m.topic_path || `topic #${m.topic_id}`}
                          </td>
                          <td className="px-6 py-2 text-sm text-gray-700">{m.text_preview}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContentDuplicatesPage;
