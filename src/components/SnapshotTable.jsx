import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { formatDate } from '../utils/formatters';

// Replaces JobTable.jsx — fed by GET /api/v1/dedup/snapshots instead of the
// old GET /v1/jobs job list.
const SnapshotTable = ({ snapshots }) => {
  const navigate = useNavigate();

  if (!snapshots || snapshots.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
        <p className="text-gray-500">No snapshots yet. Run detection above to create one.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-canvas">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Snapshot ID</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Workspace Path</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detected</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Groups</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pending</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Promoted</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Archived</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {snapshots.map((s) => (
              <tr key={s.snapshot_id} className="hover:bg-brand-soft/40 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{s.snapshot_id}</td>
                <td className="px-6 py-4 text-sm text-gray-500 break-all max-w-xs">{s.workspace_path}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(s.created_at)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{s.total_groups}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full font-medium">{s.pending}</span></td>
                <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="bg-green-100 text-green-800 px-2.5 py-0.5 rounded-full font-medium">{s.promoted}</span></td>
                {/* Promoted groups whose original files are archived - the normal end state of a promotion. */}
                <td className="px-6 py-4 whitespace-nowrap text-sm"><span className="bg-slate-100 text-slate-800 px-2.5 py-0.5 rounded-full font-medium">{s.archived}</span></td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button
                    onClick={() => navigate(`/snapshots/${s.snapshot_id}`)}
                    className="flex items-center space-x-1 text-brand hover:text-brand-hover transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Open</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SnapshotTable;
