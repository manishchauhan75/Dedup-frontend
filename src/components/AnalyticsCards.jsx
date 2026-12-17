import {
  Files,
  Layers,
  Copy,
  CheckCircle,
  Eye,
  Sparkles,
  Upload,
  XCircle,
  Archive,
  Clock,
  Lightbulb,
  ListChecks,
  BookOpen,
  BookText,
  Bookmark,
} from 'lucide-react';
import { formatNumber } from '../utils/formatters';

// Generic over one EntityTypeAnalytics-shaped object (dita or images) from
// GET /api/v1/dedup/{snapshot_id}/analytics — replaces the old separate
// SummaryCards/DitaSummaryCards, which were hardcoded to two different,
// now-obsolete report shapes.
//
// topicTypes (optional): the dita-only { concept, task, reference, topic, glossary }
// breakdown from analytics.dita.topic_types - omitted for images, which have no topic types.
const AnalyticsCards = ({ title, analytics, topicTypes }) => {
  const a = analytics || {};

  const cards = [
    { label: 'Total Files', value: a.total_files, icon: Files, color: 'text-blue-800', bg: 'bg-blue-500', card: 'bg-blue-50 border-blue-200' },
    { label: 'Duplicate Groups', value: a.duplicate_groups, icon: Layers, color: 'text-cyan-800', bg: 'bg-cyan-500', card: 'bg-cyan-50 border-cyan-200' },
    { label: 'Duplicate Files', value: a.duplicate_files, icon: Copy, color: 'text-purple-800', bg: 'bg-purple-500', card: 'bg-purple-50 border-purple-200' },
    { label: 'Exact Matches', value: a.exact_matches, icon: CheckCircle, color: 'text-green-800', bg: 'bg-green-500', card: 'bg-green-50 border-green-200' },
    { label: 'Near Duplicates', value: a.near_duplicates, icon: Sparkles, color: 'text-yellow-800', bg: 'bg-yellow-500', card: 'bg-yellow-50 border-yellow-200' },
    { label: 'Reviewed', value: a.reviewed, icon: Eye, color: 'text-blue-800', bg: 'bg-blue-500', card: 'bg-blue-50 border-blue-200' },
    { label: 'Promoted', value: a.promoted, icon: Upload, color: 'text-emerald-800', bg: 'bg-emerald-500', card: 'bg-emerald-50 border-emerald-200' },
    { label: 'Dismissed', value: a.dismissed, icon: XCircle, color: 'text-red-800', bg: 'bg-red-500', card: 'bg-red-50 border-red-200' },
    { label: 'Archived', value: a.archived, icon: Archive, color: 'text-slate-800', bg: 'bg-slate-500', card: 'bg-slate-50 border-slate-200' },
    { label: 'Remaining', value: a.remaining, icon: Clock, color: 'text-pink-800', bg: 'bg-pink-500', card: 'bg-pink-50 border-pink-200' },
  ];

  const topicTypeCards = topicTypes
    ? [
        { label: 'Concept', value: topicTypes.concept, icon: Lightbulb, color: 'text-purple-800', bg: 'bg-purple-500', card: 'bg-purple-50 border-purple-200' },
        { label: 'Task', value: topicTypes.task, icon: ListChecks, color: 'text-blue-800', bg: 'bg-blue-500', card: 'bg-blue-50 border-blue-200' },
        { label: 'Reference', value: topicTypes.reference, icon: BookOpen, color: 'text-teal-800', bg: 'bg-teal-500', card: 'bg-teal-50 border-teal-200' },
        { label: 'Topic', value: topicTypes.topic, icon: BookText, color: 'text-gray-800', bg: 'bg-gray-500', card: 'bg-gray-50 border-gray-200' },
        { label: 'Glossary', value: topicTypes.glossary, icon: Bookmark, color: 'text-amber-800', bg: 'bg-amber-500', card: 'bg-amber-50 border-amber-200' },
      ]
    : [];

  const renderCard = (card) => (
    <div key={card.label} className={`${card.card} rounded-xl p-4 border`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-xs font-medium">{card.label}</p>
          <p className={`text-2xl font-bold mt-1 ${card.color}`}>{formatNumber(card.value || 0)}</p>
        </div>
        <div className={`${card.bg} p-2 rounded-lg`}>
          <card.icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {cards.map(renderCard)}
      </div>
      {topicTypeCards.length > 0 && (
        <>
          <p className="text-gray-500 text-xs uppercase tracking-wider mt-6 mb-3">Topic Types</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {topicTypeCards.map(renderCard)}
          </div>
        </>
      )}
    </div>
  );
};

export default AnalyticsCards;
