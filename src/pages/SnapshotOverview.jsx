import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Image as ImageIcon, History, Combine } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAnalytics } from '../api/dedup';
import AnalyticsCards from '../components/AnalyticsCards';
import Loader from '../components/Loader';

const SnapshotOverview = () => {
  const { snapshotId } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const fetchData = async () => {
    try {
      setAnalytics(await getAnalytics(snapshotId));
      setNotFound(false);
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFound(true);
      } else {
        toast.error('Failed to fetch snapshot analytics');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshotId]);

  if (loading) return <Loader />;

  if (notFound) {
    return (
      <div className="min-h-screen bg-canvas">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <button onClick={() => navigate('/')} className="flex items-center space-x-2 text-gray-500 hover:text-brand mb-6">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div className="bg-white rounded-xl p-12 border border-gray-200 text-center">
            <p className="text-gray-500">Snapshot "{snapshotId}" not found. Run detection first.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <button
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-gray-500 hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
              <span className="bg-violet-600 p-1.5 rounded-lg"><FileText className="w-5 h-5 text-white" /></span>
              <span>DITA</span>
            </h2>
            <div className="flex space-x-4">
              <Link to={`/snapshots/${snapshotId}/dita/groups`} className="text-brand hover:text-brand-hover text-sm font-medium">
                Duplicate Groups &rarr;
              </Link>
              <Link
                to={`/snapshots/${snapshotId}/dita/content-duplicates`}
                className="text-brand hover:text-brand-hover text-sm font-medium flex items-center space-x-1"
              >
                <Combine className="w-4 h-4" />
                <span>Content Reuse</span>
              </Link>
              <Link
                to={`/snapshots/${snapshotId}/dita/activity`}
                className="text-brand hover:text-brand-hover text-sm font-medium flex items-center space-x-1"
              >
                <History className="w-4 h-4" />
                <span>Activity</span>
              </Link>
            </div>
          </div>
          <AnalyticsCards analytics={analytics?.dita} topicTypes={analytics?.dita?.topic_types} />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
              <span className="bg-sky-600 p-1.5 rounded-lg"><ImageIcon className="w-5 h-5 text-white" /></span>
              <span>Images</span>
            </h2>
            <div className="flex space-x-4">
              <Link to={`/snapshots/${snapshotId}/images/groups`} className="text-brand hover:text-brand-hover text-sm font-medium">
                Duplicate Groups &rarr;
              </Link>
              <Link
                to={`/snapshots/${snapshotId}/images/activity`}
                className="text-brand hover:text-brand-hover text-sm font-medium flex items-center space-x-1"
              >
                <History className="w-4 h-4" />
                <span>Activity</span>
              </Link>
            </div>
          </div>
          <AnalyticsCards analytics={analytics?.images} />
        </div>
      </div>
    </div>
  );
};

export default SnapshotOverview;
